
import asyncio
import os
import sys
import json
import unittest
from unittest.mock import MagicMock, patch

# Add imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from normalizer import normalize_response

# Helper to create valid mock response objects
class MockGenAIResponse:
    def __init__(self, text):
        self.text = text

class TestSchemaValidation(unittest.IsolatedAsyncioTestCase):
    
    def setUp(self):
        # Base Valid JSON Data for construction
        self.base_chat = {
            "type": "chat",
            "data": {
                "message_id": "123",
                "role": "assistant",
                "content": "Hello",
                "timestamp": "2023-01-01T00:00:00"
            },
            "meta": {
                "version": "1.0.0", 
                "model": "test", 
                "timestamp_generated": "2023-01-01T00:00:00", 
                "latency_ms": 10
            }
        }

    @patch('normalizer.client')
    async def test_A1_chat_happy_path(self, mock_client):
        """A1: Valid Chat JSON should pass immediately."""
        print("\n🧪 A1: Chat Schema Happy Path")
        
        # Setup Mock: Returns valid JSON on first call
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(self.base_chat))
        
        result = await normalize_response("Hello", "chat")
        
        self.assertEqual(result["type"], "chat")
        self.assertEqual(result["data"]["content"], "Hello")
        print("✅ PASS")

    @patch('normalizer.client')
    async def test_A2_extra_field_injection(self, mock_client):
        """A2: Extra field 'emoji' should cause validation failure and retry."""
        print("\n🧪 A2: Extra Field Injection")
        
        # 1. Invalid JSON (Extra field)
        bad_json = self.base_chat.copy()
        bad_json["data"] = self.base_chat["data"].copy()
        bad_json["data"]["emoji"] = "🙂" # Extra field
        
        # 2. Valid JSON (Clean)
        good_json = self.base_chat
        
        # Mock side_effect: First call returns Bad, Second returns Good
        mock_client.models.generate_content.side_effect = [
            MockGenAIResponse(json.dumps(bad_json)),
            MockGenAIResponse(json.dumps(good_json))
        ]
        
        result = await normalize_response("Hello", "chat")
        
        # Check if we got the good result
        self.assertNotIn("emoji", result["data"])
        # Verify retry happened (called twice)
        self.assertEqual(mock_client.models.generate_content.call_count, 2)
        print("✅ PASS (Retried and Fixed)")

    @patch('normalizer.client')
    async def test_A3_concept_missing_fields(self, mock_client):
        """A3: Concept schema missing 'key_points' should trigger retry."""
        print("\n🧪 A3: Concept Missing Fields")
        
        valid_concept = {
            "type": "concept",
            "data": {
                "concept_name": "Photo",
                "grade_level": 4,
                "subject": "Science",
                "summary": "Sun light food",
                "key_points": ["Sun", "Green"],
                "real_world_application": "Plants",
                "analogy": "Kitchen"
            },
            "meta": self.base_chat["meta"]
        }
        
        # Bad: Missing 'key_points'
        bad_concept = valid_concept.copy()
        bad_concept["data"] = valid_concept["data"].copy()
        del bad_concept["data"]["key_points"]
        
        mock_client.models.generate_content.side_effect = [
            MockGenAIResponse(json.dumps(bad_concept)),
            MockGenAIResponse(json.dumps(valid_concept))
        ]
        
        result = await normalize_response("Photosynthesis", "concept")
        
        self.assertIn("key_points", result["data"])
        self.assertEqual(mock_client.models.generate_content.call_count, 2)
        print("✅ PASS (Retried and Fixed)")

    @patch('normalizer.client')
    async def test_A4_lesson_plan_type_mismatch(self, mock_client):
        """A4: Lesson Plan 'duration_minutes' as string should fail."""
        print("\n🧪 A4: Lesson Plan Type Mismatch")

        valid_lesson = {
            "type": "lesson_plan",
            "data": {
                "topic": "Math", "grade_level": 3, "subject": "Math",
                "duration_minutes": 40, # Integer
                "objectives": ["Add"], "materials": ["Paper"], 
                "schedule": []
            },
            "meta": self.base_chat["meta"]
        }
        
        bad_lesson = valid_lesson.copy()
        bad_lesson["data"] = valid_lesson["data"].copy()
        bad_lesson["data"]["duration_minutes"] = "forty" # String (Invalid)
        
        mock_client.models.generate_content.side_effect = [
            MockGenAIResponse(json.dumps(bad_lesson)),
            MockGenAIResponse(json.dumps(valid_lesson))
        ]
        
        result = await normalize_response("Math lesson", "lesson_plan")
        
        self.assertEqual(result["data"]["duration_minutes"], 40)
        self.assertEqual(mock_client.models.generate_content.call_count, 2)
        print("✅ PASS (Retried and Fixed)")

    @patch('normalizer.client')
    async def test_A5_quiz_invalid_value(self, mock_client):
        """A5: Quiz schema - Currently checking basic structure. 
           (Note: Logic check like 'correct_option_index < len(options)' is not in JSON schema,
            but 'correct_option_index' must be integer).
           We will test integer type enforcement here."""
        print("\n🧪 A5: Quiz Type Validation")
        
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
            "meta": self.base_chat["meta"]
        }
        
        bad_quiz = valid_quiz.copy()
        bad_quiz["data"] = valid_quiz["data"].copy()
        # "E" is string, schema expects integer index
        bad_quiz["data"]["questions"] = [{
             "id": "1", "question_text": "Q1", 
             "options": ["A","B","C","D"], 
             "correct_option_index": "E", 
             "explanation": "Exp"
        }]

        mock_client.models.generate_content.side_effect = [
             MockGenAIResponse(json.dumps(bad_quiz)),
             MockGenAIResponse(json.dumps(valid_quiz))
        ]
        
        result = await normalize_response("Quiz", "quiz")
        
        q1 = result["data"]["questions"][0]
        self.assertEqual(q1["correct_option_index"], 1)
        self.assertEqual(mock_client.models.generate_content.call_count, 2)
        print("✅ PASS (Retried and Fixed)")

if __name__ == '__main__':
    unittest.main()
