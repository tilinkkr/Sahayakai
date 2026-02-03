import urllib.request
import urllib.parse
import json
import urllib.error
import time

BASE_URL = "http://localhost:8000"

def print_result(name, success, details=""):
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} - {name}")
    if details:
        print(f"   {details}")

def test_health():
    try:
        with urllib.request.urlopen(f"{BASE_URL}/health") as response:
            data = json.loads(response.read().decode('utf-8'))
            print_result("Health Check", True, f"Status: {data.get('status')}")
    except Exception as e:
        print_result("Health Check", False, str(e))

def test_chat():
    try:
        data = {"query": "Hello", "user_id": "test_user"}
        encoded_data = urllib.parse.urlencode(data).encode('utf-8')
        
        req = urllib.request.Request(f"{BASE_URL}/chat", data=encoded_data, method='POST')
        with urllib.request.urlopen(req) as response:
            # Read stream
            raw_response = response.read().decode('utf-8')
            
            # Check for SSE pattern
            if "event: " in raw_response and "data: " in raw_response:
                # Basic check: did we get a complete event or some text chunks?
                if "event: complete" in raw_response or "event: chunk" in raw_response:
                    print_result("Chat Endpoint", True, "SSE Stream received successfully.")
                else:
                    print_result("Chat Endpoint", False, f"SSE received but no clear data.\nRaw: {raw_response[:100]}...")
            else:
                # Try JSON parse (in case it wasn't streaming)
                try:
                    data = json.loads(raw_response)
                    print_result("Chat Endpoint", True, f"Response: {data.get('response')[:50]}...")
                except:
                    print_result("Chat Endpoint", False, f"Invalid format.\nRaw: {raw_response[:100]}...")
    except Exception as e:
        print_result("Chat Endpoint", False, str(e))

def test_translation_text():
    try:
        # Expects JSON body
        data = {
            "text": "Hello, how are you?", 
            "target_language": "hi", 
            "source_language": "en"
        }
        json_data = json.dumps(data).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/api/translate-text", 
            data=json_data, 
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            if "translated_text" in data:
                print_result("Translate Text", True, f"Translated: {data['translated_text']}")
            else:
                print_result("Translate Text", False, "Missing translated_text")
    except Exception as e:
        print_result("Translate Text", False, str(e))

def test_translation_batch():
    try:
        data = {
            "texts": ["Hello", "Good Morning"], 
            "target_language": "es", 
            "source_language": "en"
        }
        json_data = json.dumps(data).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/api/translate-batch", 
            data=json_data, 
            headers={'Content-Type': 'application/json'},
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            if "translated_texts" in data and len(data['translated_texts']) == 2:
                print_result("Translate Batch", True, f"Translated: {data['translated_texts']}")
            else:
                print_result("Translate Batch", False, "Invalid response")
    except Exception as e:
        print_result("Translate Batch", False, str(e))

def test_ui_translations():
    try:
        with urllib.request.urlopen(f"{BASE_URL}/api/translations/hi") as response:
            data = json.loads(response.read().decode('utf-8'))
            if "translations" in data and "dashboard" in data['translations']:
                print_result("UI Translations", True, f"Dashboard in Hindi: {data['translations']['dashboard']}")
            else:
                print_result("UI Translations", False, "Invalid structure")
    except Exception as e:
        print_result("UI Translations", False, str(e))

def test_explain_concept():
    try:
        data = {
            "concept": "Gravity",
            "grade": 9,
            "language": "en",
            "user_id": "test_user",
            "curriculum_type": "ncert"
        }
        post_data = urllib.parse.urlencode(data).encode('utf-8')
        req = urllib.request.Request(
            f"{BASE_URL}/learning/concept", 
            data=post_data, 
            method='POST'
        )
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            success = True
            details = "Response received."
            if "error" in data:
                success = False # Consider it a fail if there's an explicit error key, though my previous test showed it as a fallback with error key
                details = f"Error in response: {data['error']}"
            elif "response" in data:
                 details = f"Response length: {len(data['response'])}"
            
            print_result("Explain Concept", success, details)
            
    except Exception as e:
        print_result("Explain Concept", False, str(e))

if __name__ == "__main__":
    print("Running Comprehensive API Tests...")
    print("-" * 30)
    test_health()
    test_chat()
    test_translation_text()
    test_translation_batch()
    test_ui_translations()
    test_explain_concept()
    print("-" * 30)
    print("Tests Completed.")
