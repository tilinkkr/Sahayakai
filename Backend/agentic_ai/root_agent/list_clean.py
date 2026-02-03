import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
key = os.getenv('GOOGLE_API_KEY')
print(f"Key loaded: {'Yes' if key else 'No'} (First 4: {key[:4] if key else 'None'})")

genai.configure(api_key=key)

print("Listing models:")
try:
    for m in genai.list_models():
        print(f"MODEL: {m.name}")
except Exception as e:
    print(f"ERROR: {e}")
