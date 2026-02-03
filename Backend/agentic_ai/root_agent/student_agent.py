import difflib
import re

class StudentAssessmentAgent:
    def __init__(self):
        pass

    def evaluate_reading(self, expected_text: str, transcribed_text: str) -> dict:
        """
        Evaluates reading fluency by comparing expected vs. actual speech.
        Returns score, mistakes, and feedback.
        """
        # Normalize text (remove punctuation, lowercase)
        exp_clean = self._normalize(expected_text)
        act_clean = self._normalize(transcribed_text)
        
        # Calculate similarity ratio
        matcher = difflib.SequenceMatcher(None, exp_clean, act_clean)
        similarity_score = matcher.ratio() * 100
        
        # Identify specific word errors
        expected_words = exp_clean.split()
        actual_words = act_clean.split()
        
        matches = 0
        missed_words = []
        
        # Simple word matching (can be improved with SequenceMatcher opcodes)
        # This is a basic "bag of words" check for prototype
        expected_set = set(expected_words)
        actual_set = set(actual_words)
        
        matches = len(expected_set.intersection(actual_set))
        total_unique = len(expected_set)
        
        if total_unique > 0:
            word_accuracy = (matches / total_unique) * 100
        else:
            word_accuracy = 0
            
        # Feedback logic
        rating = "Needs Improvement"
        if word_accuracy > 90:
            rating = "Excellent"
        elif word_accuracy > 70:
            rating = "Good"
        elif word_accuracy > 50:
            rating = "Average"
            
        return {
            "score": round(word_accuracy, 1),
            "similarity_raw": round(similarity_score, 1),
            "rating": rating,
            "transcribed_text": transcribed_text,
            "expected_text": expected_text,
            "mistakes_count": total_unique - matches
        }

    def _normalize(self, text: str) -> str:
        # Remove punctuation and converting to lower case
        return re.sub(r'[^\w\s]', '', text).lower().strip()

# Global instance
student_agent = StudentAssessmentAgent()
