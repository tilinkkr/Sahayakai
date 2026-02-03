
import json
import os
import datetime
import uuid
import sys
from typing import Dict, Any, Optional

try:
    from jsonschema import validate, ValidationError
except ImportError:
    validate = None
    ValidationError = None

from google import genai
from google.genai import types

# Initialize credentials similar to classifier
try:
    client = genai.Client(
        vertexai=True, 
        project=os.environ.get("PROJECT_ID"), 
        location="us-central1"
    )
except Exception:
    client = None

# Load contracts from the root directory relative to this file
CONTRACTS_PATH = os.path.join(os.path.dirname(__file__), "../../../contracts.json")

def load_schema(intent_type: str) -> Dict[str, Any]:
    """Loads the specific schema for the given intent from contracts.json"""
    try:
        with open(CONTRACTS_PATH, 'r') as f:
            contracts = json.load(f)
        
        schema = contracts.get("schemas", {}).get(intent_type)
        if not schema:
            print(f"Warning: Schema for {intent_type} not found in contracts.json")
            return {}
        
        # Critical Fix: Inject definitions so $ref works in sub-schema validation
        if "definitions" in contracts:
            schema["definitions"] = contracts["definitions"]
            
        return schema
    except Exception as e:
        print(f"Error loading contracts.json: {e}")
        return {}

SYSTEM_PROMPT_TEMPLATE = """SYSTEM ROLE:
You are the Schema Normalization Agent.

INPUT:
Raw agent-generated content (unstructured).

TASK:
Transform the content into the EXACT predefined JSON schema below.

TARGET SCHEMA:
{schema}

RULES:
- Do not invent new fields.
- Do not omit required fields.
- Fill missing values with safe defaults (e.g. "N/A" for strings, [] for arrays).
- Ensure valid JSON only.
- Map the raw content to the 'data' field of the schema.
- For 'meta', generate strict values:
    - version: "1.0.0"
    - model: "gemini-2.5-flash"
    - timestamp_generated: (current ISO time)
    - latency_ms: 0
- CRITICAL: Strip all Markdown formatting (hashes, asterisks, etc.) from textual content. Return plain text only.
- CRITICAL: Keep all JSON keys in English as defined in the schema. Do NOT translate keys. Translate only the values.

OUTPUT:
Return ONLY the normalized JSON object matching the target schema.
"""

MAX_RETRIES = 3

def _strip_markdown(obj: Any) -> Any:
    """Recursively strips markdown-like syntax from strings in the object."""
    if isinstance(obj, str):
        # Basic stripping of common markdown headers and bolding
        # Remove leading ### or ** 
        import re
        # Remove headers
        text = re.sub(r'^#+\s*', '', obj)
        # Remove bold/italic **text** or *text*
        text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)
        text = re.sub(r'\*(.*?)\*', r'\1', text)
        return text.strip()
    elif isinstance(obj, list):
        return [_strip_markdown(item) for item in obj]
    elif isinstance(obj, dict):
        return {k: _strip_markdown(v) for k, v in obj.items()}
    return obj

async def normalize_response(raw_text: str, intent_type: str) -> Dict[str, Any]:
    """
    Normalizes raw text into the strict schema for the given intent.
    Includes validation and retry loop.
    """
    if not client:
        return _create_safe_fallback(intent_type, raw_text)

    schema = load_schema(intent_type)
    if not schema:
        return _create_safe_fallback(intent_type, raw_text)

    prompt = SYSTEM_PROMPT_TEMPLATE.replace("{schema}", json.dumps(schema, indent=2))
    
    last_error = None

    for attempt in range(MAX_RETRIES):
        try:
            print(f"🔄 Normalization Attempt {attempt + 1}/{MAX_RETRIES}")
            
            # If retrying, append error context to prompt
            current_prompt = prompt
            if last_error:
                current_prompt += f"\n\nCRITICAL FIX REQUIRED: Previous attempt failed validation with error: {str(last_error)}. Fix this violation."

            response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=[
                    types.Content(role="system", parts=[types.Part(text=current_prompt)]),
                    types.Content(role="user", parts=[types.Part(text=raw_text)])
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.0
                )
            )
            
            if response.text:
                data = json.loads(response.text)
                
                # C3: Post-processing to strip markdown
                data = _strip_markdown(data)
                
                # VALIDATE
                if validate:
                    validate(instance=data, schema=schema)
                    print("✅ Validation Successful")
                    return data
                else:
                    print("⚠️ jsonschema not installed, skipping strict validation")
                    return data
            
        except (json.JSONDecodeError, ValidationError, Exception) as e:
            print(f"❌ Attempt {attempt + 1} Failed: {e}")
            last_error = e
            # Continue to next retry
            
    print("🚨 All retries failed. Returning Safe Fallback.")
    return _create_safe_fallback(intent_type, raw_text, error_msg=str(last_error))

def _create_safe_fallback(intent_type: str, raw_text: str, error_msg: str = None) -> Dict[str, Any]:
    """
    Creates a strictly valid schema object populated with safe default values.
    This ensures the frontend never receives a structure mismatch.
    """
    timestamp = datetime.datetime.now().isoformat()
    meta = {
        "version": "1.0.0",
        "model": "safe_fallback",
        "timestamp_generated": timestamp,
        "latency_ms": 0,
        "source": "Not Found", # Per requirement
        "confidence": 0.3 # Per verification requirement D2
    }

    # Retrieve schema to know structure, or hardcode defaults based on intent
    # Here we hardcode defaults matching contracts.json to ensure 100% safety even if schema load fails
    
    data = {}
    
    if intent_type == "chat":
        data = {
            "message_id": str(uuid.uuid4()),
            "role": "assistant",
            "content": raw_text if raw_text else "Content unavailable.",
            "timestamp": timestamp
        }
    
    elif intent_type == "concept":
        data = {
            "concept_name": "Unknown Concept",
            "grade_level": 0,
            "subject": "General",
            "summary": "Could not generate structured concept data. Raw content: " + (raw_text[:100] + "..." if raw_text else ""),
            "key_points": [],
            "real_world_application": "N/A",
            "analogy": "N/A"
        }
    
    elif intent_type == "lesson_plan":
        data = {
            "topic": "Lesson Plan Generation Failed",
            "grade_level": 0,
            "subject": "General",
            "duration_minutes": 0,
            "objectives": ["Content generation failed"],
            "materials": [],
            "schedule": []
        }
        
    elif intent_type == "quiz":
        data = {
            "title": "Quiz Generation Failed",
            "grade_level": 0,
            "subject": "General",
            "questions": []
        }
    
    else:
        # Default fallback for unknown intents
        data = {}

    return {
        "type": intent_type,
        "data": data,
        "meta": meta
    }
