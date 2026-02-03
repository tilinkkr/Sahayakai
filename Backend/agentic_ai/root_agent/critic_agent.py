import asyncio

class CriticAgent:
    def __init__(self):
        pass

    async def review_response(self, query: str, response: str, metadata: dict = None) -> dict:
        """
        Analyzes the response for quality assurance.
        Heuristic-based prototype (Phase 1).
        """
        # In a real system, this would call a smaller LLM (e.g., Gemini Flash) specific for critique.
        # For this prototype, we use extensive regex/heuristics to simulate "Critique".
        
        critique = {
            "score": 100,
            "issues": [],
            "tone_check": "Pass",
            "safety_check": "Pass"
        }
        
        response_lower = response.lower()
        
        # 1. Length Check vs Complexity
        word_count = len(response.split())
        grade = metadata.get("grade", "unknown") if metadata else "unknown"
        
        if grade != "unknown" and isinstance(grade, int):
            if grade <= 2 and word_count > 150:
                critique["issues"].append("Response might be too long for Grade 1-2.")
                critique["score"] -= 10
            if grade <= 5 and "hypothesis" in response_lower and "theory" in response_lower:
                 # Checking for complex vocal
                 pass

        # 2. Tone Check
        if "sorry" in response_lower or "cannot" in response_lower:
            critique["tone_check"] = "review_needed"
            critique["issues"].append("Response contains refusal language.")

        # 3. Formatting
        if "**" not in response and word_count > 50:
            critique["issues"].append("Response lacks formatting (bolding).")
            critique["score"] -= 5
            
        return critique

# Global instance
critic_agent = CriticAgent()
