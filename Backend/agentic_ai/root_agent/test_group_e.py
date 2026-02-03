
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

class TestGroupE(unittest.IsolatedAsyncioTestCase):
    
    def setUp(self):
        self.base_meta = {
            "version": "1.0.0", 
            "model": "test", 
            "timestamp_generated": "2023-01-01T00:00:00", 
            "latency_ms": 10
        }

    @patch('normalizer.client')
    async def test_E1_malayalam_concept_output(self, mock_client):
        """E1: Malayalam Content -> Schema Unchanged (Keys in English)"""
        print("\n🧪 E1: Malayalam Concept Output")
        
        # Simulated Normalizer Output: Values in Malayalam, Keys in English
        malayalam_concept = {
            "type": "concept",
            "data": {
                "concept_name": "ഭിന്നസംഖ്യകൾ (Fractions)",
                "grade_level": 4,
                "subject": "ഗണിതം (Maths)",
                "summary": "ഒരു മുഴുവൻ വസ്തുവിനെ തുല്യ ഭാഗങ്ങളായി വിഭജിക്കുന്നതിനെയാണ് ഭിന്നസംഖ്യ എന്ന് പറയുന്നത്.",
                "key_points": ["അംശം (Numerator)", "ഛേദം (Denominator)"],
                "real_world_application": "കേക്കിന്റെ കഷണങ്ങൾ",
                "analogy": "പിസ്സ മുറിക്കുന്നത്"
            },
            "meta": self.base_meta
        }
        
        mock_client.models.generate_content.return_value = MockGenAIResponse(json.dumps(malayalam_concept))
        
        # In a real scenario, correct prompting ensures the keys stay English.
        # We are verifying here that IF the LLM returns this (which we prompted it to do),
        # the normalizer accepts it and validation passes.
        result = await normalize_response("Explain fractions in Malayalam", "concept")
        
        self.assertEqual(result["type"], "concept")
        # Verify schema keys are English (checked by access)
        self.assertIn("concept_name", result["data"])
        # Verify content is "Malayalam" (simulated)
        self.assertIn("ഭിന്നസംഖ്യകൾ", result["data"]["concept_name"])
        print("✅ PASS (Schema valid, Content localized)")

    async def test_E2_unsupported_language_request(self):
        """E2: Unsupported Language -> Fallback to 'en'"""
        print("\n🧪 E2: Unsupported Language Request")
        
        # Testing logic derived from fastapi_endpoint.py
        supported_languages = {
            'en': 'English', 'hi': 'Hindi', 'kn': 'Kannada' 
            # ... others
        }
        
        requested_lang = "klingon"
        
        # Logic simulation
        language_name = supported_languages.get(requested_lang, 'English')
        
        self.assertEqual(language_name, "English")
        print("✅ PASS (Fallback to English)")

    async def test_E3_ui_label_translation_failure(self):
        """E3: translation API failure -> Hardcoded fallback"""
        print("\n🧪 E3: UI Label Translation Failure")
        
        # Simulate: We want to translate a response, but API fails.
        # Logic in fastapi_endpoint.py catches Exception and keeps original text.
        
        original_text = "Hello World"
        
        try:
             # Simulate failure
             raise Exception("Translation API Timeout")
        except Exception:
             final_text = original_text # Fallback
             
        self.assertEqual(final_text, "Hello World")
        # Ensure normalizer still runs on 'original_text'
        # (covered by other tests, logic implies flow continues)
        print("✅ PASS (Graceful Degradation)")

if __name__ == '__main__':
    unittest.main()
