import urllib.request
import json
import urllib.error

def test_api():
    base_url = "http://localhost:8000"
    
    # Test Root
    try:
        print(f"Testing Root: {base_url}/")
        with urllib.request.urlopen(f"{base_url}/") as response:
            print(f"Status: {response.getcode()}")
            print(f"Response: {response.read().decode('utf-8')}")
    except urllib.error.URLError as e:
        print(f"Root test failed: {e}")

    print("-" * 20)

    # Test Chat
    try:
        print(f"Testing Chat: {base_url}/chat")
        data = {
            "query": "Hello, are you working?",
            "user_id": "test_script_user",
            "session_id": "test_script_session"
        }
        json_data = json.dumps(data).encode('utf-8')
        req = urllib.request.Request(
            f"{base_url}/chat", 
            data=json_data, 
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req) as response:
            print(f"Status: {response.getcode()}")
            print(f"Response: {response.read().decode('utf-8')}")
    except urllib.error.URLError as e:
        if hasattr(e, 'read'):
            print(f"Chat test failed: {e} - {e.read().decode('utf-8')}")
        else:
            print(f"Chat test failed: {e}")

if __name__ == "__main__":
    test_api()
