
import json
import os
import sys
from jsonschema import validate, ValidationError

# Load contract
CONTRACTS_PATH = os.path.join(os.path.dirname(__file__), "../../../contracts.json")
with open(CONTRACTS_PATH, 'r') as f:
    contracts = json.load(f)
schema = contracts["schemas"]["quiz"]

valid_quiz = {
    "type": "quiz",
    "data": {
        "title": "Water", "grade_level": 5, "subject": "Science",
        "questions": [{
            "id": "1", "question_text": "Q1", 
            "options": ["A","B","C","D"], 
            "correct_option_index": 1, 
            "explanation": "Exp"
        }]
    },
    "meta": {
        "version": "1.0.0", 
        "model": "test", 
        "timestamp_generated": "2023-01-01T00:00:00", 
        "latency_ms": 10
    }
}

print("Validating Quiz Fixture...")
try:
    validate(instance=valid_quiz, schema=schema)
    print("✅ Validation Passed")
except ValidationError as e:
    print(f"❌ Validation Failed: {e.message}")
    print(f"Path: {e.path}")
    print(f"Schema Path: {e.schema_path}")
