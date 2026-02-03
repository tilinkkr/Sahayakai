import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))

print("--- START VALID MODELS ---")
for m in genai.list_models():
    if 'generateContent' in m.supported_generation_methods:
        try:
            model = genai.GenerativeModel(m.name)
            response = model.generate_content("test")
            print(f"VALID: {m.name}")
        except:
            pass
print("--- END VALID MODELS ---")
