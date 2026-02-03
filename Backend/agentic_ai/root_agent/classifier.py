from enum import Enum
from pydantic import BaseModel
import json
import os
from google import genai
from google.genai import types

# Initialize the client using Google Cloud environment variables
# Expects GOOGLE_APPLICATION_CREDENTIALS to be set
try:
    client = genai.Client(
        vertexai=True, 
        project=os.environ.get("PROJECT_ID"), 
        location="us-central1"
    )
except Exception as e:
    print(f"Warning: Failed to initialize Vertex AI client for classifier: {e}")
    client = None

class IntentType(str, Enum):
    CHAT = "chat"
    CONCEPT = "concept"
    LESSON_PLAN = "lesson_plan"
    QUIZ = "quiz"

class IntentOutput(BaseModel):
    type: IntentType

SYSTEM_PROMPT = """SYSTEM ROLE:
You are the Root Agent request classifier.

TASK:
Given a teacher query, classify it into EXACTLY ONE response type:
["chat", "concept", "lesson_plan", "quiz"]

RULES:
- Never return multiple types.
- If unclear, default to "chat".
- Curriculum-related learning queries → "concept".
- Planning or scheduling → "lesson_plan".
- Assessment generation → "quiz".

OUTPUT:
Return ONLY:
{ "type": "<selected_type>" }"""

async def classify_request(query: str) -> str:
    """
    Classifies the user query into one of the strict intent types.
    Returns: string value of IntentType (chat, concept, lesson_plan, quiz)
    """
    if not client:
        print("Classifier client not initialized, defaulting to chat")
        return IntentType.CHAT.value

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Content(
                    role="system",
                    parts=[types.Part(text=SYSTEM_PROMPT)]
                ),
                types.Content(
                    role="user",
                    parts=[types.Part(text=query)]
                )
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=IntentOutput,
                temperature=0.0
            )
        )
        
        if response.parsed:
            return response.parsed.type.value
        
        # Fallback if parsing fails but text is present
        text = response.text.strip().lower()
        if "lesson_plan" in text: return IntentType.LESSON_PLAN.value
        if "concept" in text: return IntentType.CONCEPT.value
        if "quiz" in text: return IntentType.QUIZ.value
        return IntentType.CHAT.value

    except Exception as e:
        print(f"Classification error: {e}")
        return IntentType.CHAT.value
