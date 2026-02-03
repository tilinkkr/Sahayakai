
import asyncio
import os
import sys
import json
import unittest
from unittest.mock import MagicMock, patch

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from normalizer import normalize_response

class MockGenAIResponse:
    def __init__(self, text):
        self.text = text

class TestGroupD(unittest.IsolatedAsyncioTestCase):
    
    def setUp(self):
        self.base_meta = {
            "version": "1.0.0", 
            "model": "test", 
            "timestamp_generated": "2023-01-01T00:00:00", 
            "latency_ms": 10
        }
        self.valid_data = {
            "type": "concept",
            "data": {
                "concept_name": "A", "grade_level": 1, "subject": "S",
                "summary": "Sum", "key_points": ["K"],
                "real_world_application": "R", "analogy": "A"
            },
            "meta": self.base_meta
        }

    @patch('normalizer.client')
    async def test_D1_single_failure_retry(self, mock_client):
        """D1: Single Failure -> Successful Retry"""
        print("\n🧪 D1: Single Failure -> Successful Retry")
        
        # 1. Invalid (Missing required field 'summary')
        bad_json = self.valid_data.copy()
        bad_json["data"] = self.valid_data["data"].copy()
        del bad_json["data"]["summary"]
        
        # 2. Valid
        good_json = self.valid_data
        
        mock_client.models.generate_content.side_effect = [
            MockGenAIResponse(json.dumps(bad_json)), # Attempt 1: Fail
            MockGenAIResponse(json.dumps(good_json)) # Attempt 2: Success
        ]
        
        result = await normalize_response("Query", "concept")
        
        self.assertEqual(result["type"], "concept")
        self.assertEqual(result["data"]["concept_name"], "A")
        # Ensure we called generate twice
        self.assertEqual(mock_client.models.generate_content.call_count, 2)
        print("✅ PASS (Retried exactly once)")

    @patch('normalizer.client')
    async def test_D2_max_retry_exceeded(self, mock_client):
        """D2: Max Retry Exceeded -> Safe Fallback"""
        print("\n🧪 D2: Max Retry Exceeded -> Fallback")
        
        # Always return invalid data
        bad_json = self.valid_data.copy()
        bad_json["data"] = self.valid_data["data"].copy()
        del bad_json["data"]["summary"]
        
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(bad_json))
        
        result = await normalize_response("Query", "concept")
        
        # Should be fallback
        self.assertEqual(result["meta"]["model"], "safe_fallback")
        self.assertEqual(result["meta"]["source"], "Not Found")
        
        # Check for D2 specific requirement: confidence 0.3
        # Note: If stricter schema validation rules blocked 'confidence', this might fail or be filtered?
        # But normalizer fallback creation injects it.
        self.assertEqual(result["meta"].get("confidence"), 0.3)
        
        # Verify it tried 3 times
        self.assertEqual(mock_client.models.generate_content.call_count, 3)
        print("✅ PASS (Fallback triggered after 3 retries)")

    @patch('normalizer.client')
    async def test_D3_never_return_partial(self, mock_client):
        """D3: Never Return Broken/Partial Output"""
        print("\n🧪 D3: Never Return Broken Output")
        
        # Simulate broken JSON syntax (response.text is not valid json)
        mock_client.models.generate_content.return_value = MockGenAIResponse("{ 'broken': ...")
        
        result = await normalize_response("Query", "concept")
        
        # Should catch JSONDecodeError and eventually fallback
        self.assertEqual(result["meta"]["model"], "safe_fallback")
        # Ensure is dictionary (valid structure), not string or None
        self.assertIsInstance(result, dict)
        print("✅ PASS (Handled JSONDecodeError cleanly)")

if __name__ == '__main__':
    unittest.main()
