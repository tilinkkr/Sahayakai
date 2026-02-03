
import asyncio
import os
import sys

# Add the current directory to sys.path to ensure modules can be imported
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from classifier import classify_request, IntentType

async def run_tests():
    test_cases = [
        ("Hello, how are you today?", "chat"),
        ("Explain the concept of Photosynthesis for Grade 5", "concept"),
        ("What is Newton's Second Law?", "concept"), # Could be concept or chat, but specific curriculum Q usually concept
        ("Create a lesson plan for teaching Gravity to 6th graders", "lesson_plan"),
        ("Make a weekly schedule for Math class", "lesson_plan"),
        ("Generate a 5 question MCQ quiz on Indian History", "quiz"),
        ("Prepare some assessment questions about Water Cycle", "quiz"),
        ("Who is the Prime Minister of India?", "chat"), # Simple fact
    ]

    print("🚀 Starting Classifier Tests...\n")
    
    passed = 0
    total = len(test_cases)

    for query, expected in test_cases:
        print(f"Query: '{query}'")
        try:
            result = await classify_request(query)
            print(f"  Expected: {expected}")
            print(f"  Actual:   {result}")
            
            if result == expected:
                print("  ✅ PASS")
                passed += 1
            else:
                print("  ❌ FAIL")
        except Exception as e:
            print(f"  ⚠️ ERROR: {e}")
        print("-" * 30)

    print(f"\n📊 Test Results: {passed}/{total} Passed")
    
    if passed == total:
        print("\n✨ All tests passed! Classifier is working correctly.")
    else:
        print("\n⚠️ Some tests failed. Please review.")

if __name__ == "__main__":
    # Check if PROJECT_ID is set, if not warn user
    if not os.environ.get("PROJECT_ID"):
        print("Warning: PROJECT_ID environment variable not set. Gemini API calls may fail.")
    
    asyncio.run(run_tests())
