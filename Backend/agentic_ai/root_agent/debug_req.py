import requests
import json

url = "http://127.0.0.1:8001/learning/concept"
data = {
    "concept": "Volcano",
    "grade": "6",
    "language": "English",
    "curriculum_type": "NCERT"
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, data=data)
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        res_json = response.json()
        image_data = res_json.get("image_data")
        print("XXX_IMAGE_DATA_START_XXX")
        print(json.dumps(image_data, indent=2))
        print("XXX_IMAGE_DATA_END_XXX")
        
        # print("\n--- Full Response Preview ---")
        # print(str(res_json)[:500])
    else:
        print("Error Response:", response.text)
        
except Exception as e:
    print(f"Request Failed: {e}")
