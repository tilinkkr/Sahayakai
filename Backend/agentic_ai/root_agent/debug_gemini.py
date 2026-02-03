import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load env vars
load_dotenv()

api_key = os.getenv('GOOGLE_API_KEY')
if not api_key:
    print("❌ No API key found in .env")
    exit(1)

genai.configure(api_key=api_key)

print(f"🔑 Using API Key: {api_key[:10]}...")
print("\n🔎 Listing available models for generateContent method:")

valid_models = []

try:
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(f"  - {m.name}")
            valid_models.append(m.name)
except Exception as e:
    print(f"❌ Error listing models: {e}")
    exit(1)

if not valid_models:
    print("\n❌ No models found!")
    exit(1)
    
print("\n🧪 Testing generation with found models...")

test_prompt = "Hello, say 'Test Successful' if you can read this."

for model_name in valid_models:
    # Try cleaner names logic
    # list_models returns 'models/gemini-pro', but we usually instantiate with 'gemini-pro'
    # Check both
    
    candidates = [model_name, model_name.replace("models/", "")]
    
    for candidate in candidates:
        print(f"\nTrying model: '{candidate}'...")
        try:
            model = genai.GenerativeModel(candidate)
            response = model.generate_content(test_prompt)
            print(f"  ✅ SUCCESS! Response: {response.text.strip()}")
            
            # Found a working one? Stop and recommend it?
            # We continue to test others just in case.
        except Exception as e:
            print(f"  ❌ Failed: {e}")

print("\n🏁 Done.")
