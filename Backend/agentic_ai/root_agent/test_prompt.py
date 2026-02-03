import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load env
load_dotenv()
api_key = os.getenv('GOOGLE_API_KEY')
genai.configure(api_key=api_key)

MODEL_NAME = 'gemini-pro'
print(f"\n🧪 Testing Model: {MODEL_NAME}")
print("--------------------------------------------------")

try:
    model = genai.GenerativeModel(MODEL_NAME)
    response = model.generate_content("Explain 'gravity' in one short sentence.")
    
    print("✅ RESPONSE RECEIVED:")
    print(response.text)
    print("--------------------------------------------------")
except Exception as e:
    print(f"❌ ERROR: {e}")
