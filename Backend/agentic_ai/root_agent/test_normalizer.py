
import asyncio
import os
import sys
import json

# Add the current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from normalizer import normalize_response

async def run_tests():
    # Mock raw responses typically returned by the Agent
    test_cases = [
        {
            "intent": "chat",
            "raw": "Hello! I am Sahayak. How can I help you today?"
        },
        {
            "intent": "concept",
            "raw": """
            Concept: Photosynthesis
            Grade: 5
            Subject: Science
            Summary: Plants make food using sunlight.
            Key Points:
            - Sunlight is energy
            - Chlorophyll is green pigment
            """
        },
        {
            "intent": "quiz",
            "raw": """
            Here is a quiz on Gravity:
            1. What pulls us down?
            a) Magnetism b) Gravity c) Magic d) Wind
            Correct: b
            Explanation: Earth's mass creates gravity.
            """
        }
    ]

    print("🚀 Starting Normalizer Tests...\n")

    for case in test_cases:
        intent = case['intent']
        raw = case['raw']
        print(f"Testing Intent: {intent}")
        
        try:
            result = await normalize_response(raw, intent)
            print("  Normalized Output:")
            print(json.dumps(result, indent=2))
            
            # Basic Validation
            if result.get("type") == intent and "data" in result and "meta" in result:
                print("  ✅ PASS: Structure valid")
            else:
                print("  ❌ FAIL: Invalid structure")
                
        except Exception as e:
            print(f"  ⚠️ ERROR: {e}")
        print("-" * 30)

if __name__ == "__main__":
    if not os.environ.get("PROJECT_ID"):
        print("Warning: PROJECT_ID not set. Expect fallback responses.")
    asyncio.run(run_tests())
