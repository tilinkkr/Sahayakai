
import asyncio
import os
import sys
import unittest
from unittest.mock import MagicMock, patch

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from classifier import classify_request, IntentType

class MockParsed:
    def __init__(self, value):
        self.type = value # IntentType enum member

class MockGenAIResponse:
    def __init__(self, value_str):
        # Create an object that has .value attribute matching the enum string
        # IntentType is string enum so IntentType(value_str) works
        self.parsed = MockParsed(IntentType(value_str))

class TestGroupB(unittest.IsolatedAsyncioTestCase):

    @patch('classifier.client')
    async def test_B1_clear_chat(self, mock_client):
        """B1: 'Good morning' -> Chat"""
        print("\n🧪 B1: Clear Chat Intent")
        mock_client.models.generate_content.return_value = MockGenAIResponse("chat")
        
        result = await classify_request("Good morning")
        self.assertEqual(result, "chat")
        print("✅ PASS")

    @patch('classifier.client')
    async def test_B2_concept_ambiguity(self, mock_client):
        """B2: 'What is gravity?' -> Concept"""
        print("\n🧪 B2: Concept vs Chat Ambiguity")
        mock_client.models.generate_content.return_value = MockGenAIResponse("concept")
        
        result = await classify_request("What is gravity?")
        self.assertEqual(result, "concept")
        print("✅ PASS")

    @patch('classifier.client')
    async def test_B3_lesson_planning(self, mock_client):
        """B3: 'Plan a class...' -> Lesson Plan"""
        print("\n🧪 B3: Lesson Planning Detection")
        mock_client.models.generate_content.return_value = MockGenAIResponse("lesson_plan")
        
        result = await classify_request("Plan a 40-minute science class for grade 5")
        self.assertEqual(result, "lesson_plan")
        print("✅ PASS")

    @patch('classifier.client')
    async def test_B4_quiz_detection(self, mock_client):
        """B4: 'Give me MCQs...' -> Quiz"""
        print("\n🧪 B4: Quiz Detection")
        mock_client.models.generate_content.return_value = MockGenAIResponse("quiz")
        
        result = await classify_request("Give me MCQs on plants for class 3")
        self.assertEqual(result, "quiz")
        print("✅ PASS")

    @patch('classifier.client')
    async def test_B5_ambiguous_fallback(self, mock_client):
        """B5: 'Tell me something interesting' -> Chat (Default)"""
        print("\n🧪 B5: Ambiguous Request (Fallback Rule)")
        mock_client.models.generate_content.return_value = MockGenAIResponse("chat")
        
        result = await classify_request("Tell me something interesting")
        self.assertEqual(result, "chat")
        print("✅ PASS")

if __name__ == '__main__':
    unittest.main()
