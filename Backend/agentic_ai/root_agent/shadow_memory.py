import json
import os
import asyncio
from datetime import datetime
from typing import Dict, Any, Optional

# Prototype storage: Local JSON file
MEMORY_FILE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "teacher_memory_log.json")

class ShadowMemoryAgent:
    def __init__(self):
        self.file_path = MEMORY_FILE_PATH
        self._ensure_storage_exists()

    def _ensure_storage_exists(self):
        if not os.path.exists(self.file_path):
            with open(self.file_path, 'w', encoding='utf-8') as f:
                json.dump({"logs": []}, f, indent=4)

    async def log_interaction(self, user_id: str, query: str, response: str, metadata: Optional[Dict[str, Any]] = None):
        """
        Logs the interaction silently.
        Args:
            user_id: The ID of the teacher/user.
            query: The input query.
            response: The final response sent to the user.
            metadata: Additional context (intent, language, detected grade, etc.)
        """
        # Run I/O in a separate thread to avoid blocking the main response loop
        await asyncio.to_thread(self._write_log, user_id, query, response, metadata)

    def _write_log(self, user_id: str, query: str, response: str, metadata: Optional[Dict[str, Any]]):
        try:
            timestamp = datetime.now().isoformat()
            
            # Simple heuristic extraction if metadata is missing (Shadow Mode Intelligence)
            # In a real agent, this would be an LLM call, but for speed, we use heuristics or provided metadata.
            extracted_language = metadata.get("language", "unknown") if metadata else "unknown"
            extracted_grade = metadata.get("grade", "unknown") if metadata else "unknown"
            
            log_entry = {
                "timestamp": timestamp,
                "user_id": user_id,
                "query": query,
                "response_preview": response[:100] + "...", # Store only a preview to save space
                "metadata": {
                    "language": extracted_language,
                    "grade": extracted_grade,
                    "intent": metadata.get("intent", "unknown") if metadata else "unknown",
                    "source": metadata.get("source", "unknown") if metadata else "unknown"
                }
            }

            # Atomic-like write (read -> append -> write)
            # Note: Not thread-safe for high concurrency in this simple prototype, but fine for Sprint 2.
            with open(self.file_path, 'r+', encoding='utf-8') as f:
                try:
                    data = json.load(f)
                except json.JSONDecodeError:
                    data = {"logs": []}
                
                data["logs"].append(log_entry)
                
                f.seek(0)
                json.dump(data, f, indent=4)
                f.truncate()
                
            print(f"🧠 [Memory Agent] Logged interaction for User {user_id}")

        except Exception as e:
            print(f"⚠️ [Memory Agent] Failed to log interaction: {e}")

    async def get_memory_hint(self, user_id: str, current_query: str) -> Optional[str]:
        """
        Retrieves a memory hint if confidence > 0.8.
        Returns None if no relevant/high-confidence memory found.
        """
        try:
            # In a real vector DB implementation:
            # hint, score = vector_db.similarity_search(query, user_id)
            
            # PROTOTYPE LOGIC (JSON-based):
            # Check last 3 interactions for simplistic "style" matching or repeats.
            
            if not os.path.exists(self.file_path):
                return None
                
            with open(self.file_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                
            user_logs = [log for log in data.get("logs", []) if log.get("user_id") == user_id]
            if not user_logs:
                return None
                
            # Sort by timestamp descending
            user_logs.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
            recent_logs = user_logs[:5]
            
            hint = None
            confidence = 0.0
            
            # Rule 1: "Like last time" trigger
            if "like last time" in current_query.lower() or "same style" in current_query.lower():
                if len(recent_logs) > 0:
                    last_style_meta = recent_logs[0].get("metadata", {})
                    # If we had a grade/language logged, assume that's the style
                    hint = f"User previously asked about: {recent_logs[0].get('query')}. Use similar grade level/language."
                    confidence = 0.95 # High confidence because user explicitly asked
            
            # Rule 2: Consistent Grade Level
            # If user asked for Grade 5 in 3 out of last 5 queries -> Strong preference
            grades = [log.get("metadata", {}).get("grade") for log in recent_logs if log.get("metadata", {}).get("grade") != "unknown"]
            if len(grades) >= 3:
                most_common = max(set(grades), key=grades.count)
                if grades.count(most_common) >= 3:
                    hint = f"User frequently teaches Grade {most_common}. tailor answer for this level unless specified otherwise."
                    confidence = 0.85

            print(f"🧠 [Memory retrieval] Confidence: {confidence}")
            
            if confidence > 0.8:
                return hint
            
            return None

        except Exception as e:
            print(f"⚠️ [Memory Retrieval Error]: {e}")
            return None

# Global instance
memory_agent = ShadowMemoryAgent()
