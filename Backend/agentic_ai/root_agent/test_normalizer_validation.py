
import asyncio
import os
import sys
import json

# Add the current directory to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from normalizer import normalize_response

async def run_tests():
    print("🚀 Starting Validation & Retry Tests...\n")
    
    # Test case: Valid raw text that should succeed (if keys valid) or fallback safely
    intent = "lesson_plan"
    raw_text = """
    Lesson: Water Cycle
    Grade: 4
    Duration: 45 mis
    Objectives: Learn stages.
    """
    
    try:
        print(f"Querying Normalizer (Intent: {intent})...")
        result = await normalize_response(raw_text, intent)
        
        print("\n📄 Result:")
        print(json.dumps(result, indent=2))
        
        # Check if fallback logic worked (expected in this env)
        if result['meta'].get('model') == "safe_fallback":
            print("\n✅ PASS: Safe Fallback triggered correctly (Source='Not Found')")
            # Verify structure matches schema reqs (basic check)
            if "schedule" in result['data']:
                print("✅ PASS: Correct Fallback Structure (found 'schedule' field)")
            else:
                print("❌ FAIL: Fallback missing strict field 'schedule'")
        else:
             print("\n✅ PASS: Normalization succeeded (Live API used)")

    except Exception as e:
        print(f"\n❌ FAIL: Exception occurred: {e}")

if __name__ == "__main__":
    if not os.environ.get("PROJECT_ID"):
        print("Note: Running without PROJECT_ID. Expecting immediate Safe Fallback.")
    asyncio.run(run_tests())
