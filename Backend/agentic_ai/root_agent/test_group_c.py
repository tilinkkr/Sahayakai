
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

class TestGroupC(unittest.IsolatedAsyncioTestCase):
    
    def setUp(self):
        self.base_meta = {
            "version": "1.0.0", 
            "model": "test", 
            "timestamp_generated": "2023-01-01T00:00:00", 
            "latency_ms": 10
        }

    @patch('normalizer.client')
    async def test_C1_raw_to_structured(self, mock_client):
        """C1: Raw text parsed into structured Concept"""
        print("\n🧪 C1: Raw Text -> Structured Concept")
        
        # Simulated "Perfect" LLC Response for a Concept
        perfect_concept = {
            "type": "concept",
            "data": {
                "concept_name": "Photosynthesis",
                "grade_level": 4,
                "subject": "Science",
                "summary": "Plants making food.",
                "key_points": ["Sunlight", "Water"],
                "real_world_application": "Farming",
                "analogy": "Solar panels"
            },
            "meta": self.base_meta
        }
        
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(perfect_concept))
        
        # Input raw text shouldn't matter as we mock the response, 
        # but logically we are testing the "Happy Path" of the normalizer pipeline
        result = await normalize_response("Explain photosynthesis", "concept")
        
        self.assertEqual(result["type"], "concept")
        self.assertEqual(result["data"]["concept_name"], "Photosynthesis")
        print("✅ PASS")

    @patch('normalizer.client')
    async def test_C2_missing_meta_autofill(self, mock_client):
        """C2: Missing Meta -> Auto-Fill (via Failover/Retry)"""
        print("\n🧪 C2: Missing Meta -> Auto-Fill")
        
        # 1. Faulty response (Missing Meta)
        # This should fail validation because 'meta' is required in contracts.json
        faulty_json = {
            "type": "chat",
            "data": {
                "message_id": "1", "role": "assistant", "content": "Hi", "timestamp": "2023..."
            }
            # No Meta
        }
        
        # 2. Correct response (after retry) OR if retries fail, safe fallback has meta.
        # Let's simulate retries failing to produce meta, forcing Safe Fallback 
        # OR simulate retry succeeding.
        # Requirement says "Auto-Fill". 
        # If the LLM *refuses* to give meta, eventually we hit Safe Fallback which HAS meta.
        # Let's simulate persistent failure to see if Fallback saves us.
        
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(faulty_json))
        
        result = await normalize_response("Hi", "chat")
        
        # Should be Safe Fallback now, because validation for 'faulty_json' failed 3 times
        # Safe Fallback ALWAYS has meta.
        self.assertIn("meta", result)
        self.assertEqual(result["meta"]["source"], "Not Found") # Signature of fallback
        print("✅ PASS (Recovered via Fallback)")

    @patch('normalizer.client')
    async def test_C3_extra_markdown_cleanup(self, mock_client):
        """C3: Extra Markdown Cleanup"""
        print("\n🧪 C3: Extra Markdown Cleanup")
        
        # Response with Markdown in strings
        dirty_json = {
            "type": "chat",
            "data": {
                "message_id": "1", 
                "role": "assistant", 
                "content": "### Explanation\n\n**Plants** need water.", 
                "timestamp": "2023-01-01T00:00:00"
            },
            "meta": self.base_meta
        }
        
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(dirty_json))
        
        result = await normalize_response(" Explain", "chat")
        
        content = result["data"]["content"]
        # Expect '### ' and '**' to be stripped
        # "Explanation\n\nPlants need water."
        
        print(f"Cleaned Content: '{content}'")
        
        self.assertNotIn("###", content)
        self.assertNotIn("**Plants**", content)
        self.assertIn("Plants need water", content)
        print("✅ PASS")

if __name__ == '__main__':
    unittest.main()
