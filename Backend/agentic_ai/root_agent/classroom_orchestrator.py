from typing import List, Dict, Any

class ClassroomOrchestrator:
    def __init__(self):
        pass

    def generate_tasks(self, topic: str, grades: List[int]) -> Dict[int, str]:
        """
        Generates specific prompts for each grade level based on the topic.
        This function purely coordinates *what* needs to be done, not *how*.
        
        Rules:
        - Grade 1-2: Simplified explanation/Story
        - Grade 3-5: Activity/Worksheet
        - Grade 6+: Quiz/Assessment
        """
        tasks = {}
        for grade in grades:
            if grade <= 2:
                # Lower primary: Focus on storytelling and simplicity
                prompt = (
                    f"Explain the concept of '{topic}' to a Grade {grade} student. "
                    "Use a fun, short story with emojis. Keep it under 100 words."
                )
            elif 3 <= grade <= 5:
                # Upper primary: Focus on application/worksheets
                prompt = (
                    f"Create a mini-worksheet for Grade {grade} students about '{topic}'. "
                    "Include 1 definition, 1 meaningful activity, and 2 'fill in the blank' questions."
                )
            else:
                # Secondary: Focus on assessment and depth
                prompt = (
                    f"Generate a pop quiz for Grade {grade} students on '{topic}'. "
                    "Include 3 multiple-choice questions and 1 critical thinking question. Provide answers key at the bottom."
                )
            
            tasks[grade] = prompt
            
        return tasks

    def format_aggregated_response(self, topic: str, results: Dict[int, str]) -> Dict[str, Any]:
        """
        Formats the raw results into a structured response object.
        """
        formatted = {
            "topic": topic,
            "multi_grade_content": []
        }
        
        for grade, content in results.items():
            formatted["multi_grade_content"].append({
                "grade": grade,
                "type": self._get_content_type(grade),
                "content": content
            })
            
        # Sort by grade
        formatted["multi_grade_content"].sort(key=lambda x: x["grade"])
        return formatted

    def _get_content_type(self, grade: int) -> str:
        if grade <= 2: return "Story/Explanation"
        if grade <= 5: return "Worksheet"
        return "Quiz"

# Global instance
orchestrator = ClassroomOrchestrator()
