import urllib.request
import urllib.parse
import json
import urllib.error

def test_explain_concept():
    base_url = "http://localhost:8000"
    endpoint = f"{base_url}/learning/concept"
    
    # Data to send
    data = {
        "concept": "Photosynthesis",
        "grade": 7,
        "language": "en",
        "user_id": "test_script_user",
        "curriculum_type": "ncert"
    }
    
    # Encode data for Form (application/x-www-form-urlencoded)
    # The endpoint expects Form data, not JSON body
    post_data = urllib.parse.urlencode(data).encode('utf-8')
    
    print(f"Testing Explain Concept: {endpoint}")
    print(f"Data: {data}")
    
    req = urllib.request.Request(
        endpoint, 
        data=post_data, 
        method='POST'
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            print(f"Status: {response.getcode()}")
            response_body = response.read().decode('utf-8')
            try:
                json_response = json.loads(response_body)
                print("Response JSON:")
                print(json.dumps(json_response, indent=2))
            except json.JSONDecodeError:
                print(f"Response (Text): {response_body}")
                
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code} - {e.reason}")
        print(e.read().decode('utf-8'))
    except urllib.error.URLError as e:
        print(f"URL Error: {e.reason}")

if __name__ == "__main__":
    test_explain_concept()
