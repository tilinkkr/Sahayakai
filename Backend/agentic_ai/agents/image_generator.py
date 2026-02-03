"""
Image Generation Agent
Handles image generation with graceful degradation
"""
import hashlib
import os
import json
from typing import Dict, Optional
from providers.ai_router import AIProviderRouter

class ImageGenerationAgent:
    """
    Image generation with fallback chain:
    1. Gemini Image (if available)
    2. Text-based diagram description
    3. Simple prompt text
    """
    
    def __init__(self, router: AIProviderRouter, cache_dir: str = "image_cache"):
        self.router = router
        self.cache_dir = cache_dir
        os.makedirs(cache_dir, exist_ok=True)
    
    def _get_cache_key(self, prompt: str) -> str:
        """Generate cache key from prompt"""
        return hashlib.md5(prompt.encode()).hexdigest()
    
    def _get_cached_image(self, cache_key: str) -> Optional[Dict]:
        """Get cached image if exists"""
        cache_file = os.path.join(self.cache_dir, f"{cache_key}.json")
        if os.path.exists(cache_file):
            try:
                with open(cache_file, 'r') as f:
                    return json.load(f)
            except Exception as e:
                print(f"⚠️ Cache read failed: {e}")
        return None
    
    def _save_to_cache(self, cache_key: str, data: Dict):
        """Save image to cache"""
        cache_file = os.path.join(self.cache_dir, f"{cache_key}.json")
        try:
            with open(cache_file, 'w') as f:
                json.dump(data, f)
        except Exception as e:
            print(f"⚠️ Cache write failed: {e}")
    
    async def generate_diagram(
        self,
        prompt: str,
        concept: str,
        grade: int
    ) -> Dict:
        """
        Generate educational diagram with fallback chain
        
        Returns:
            {
                'type': 'image' | 'text_diagram' | 'text_only',
                'data': str,
                'provider': str,
                'cached': bool
            }
        """
        # Check cache first
        cache_key = self._get_cache_key(prompt)
        cached = self._get_cached_image(cache_key)
        if cached:
            print(f"✅ Using cached image for: {concept}")
            cached['cached'] = True
            return cached
        
        # Try Gemini Image (if available)
        try:
            # Note: This is a placeholder - actual Gemini image API may differ
            # For now, we'll skip to text diagram
            raise NotImplementedError("Gemini image not yet implemented")
        except Exception as e:
            print(f"⚠️ Image generation failed: {e}. Falling back to text diagram.")
        
        # Fallback 1: Generate text-based diagram description
        try:
            diagram_text = await self._generate_text_diagram(prompt, concept, grade)
            result = {
                'type': 'text_diagram',
                'data': diagram_text,
                'provider': 'text_fallback',
                'cached': False
            }
            self._save_to_cache(cache_key, result)
            return result
        except Exception as e:
            print(f"⚠️ Text diagram generation failed: {e}")
        
        # Fallback 2: Return simple prompt text
        result = {
            'type': 'text_only',
            'data': f"Visual representation: {prompt}",
            'provider': 'simple_text',
            'cached': False
        }
        return result
    
    async def _generate_text_diagram(self, prompt: str, concept: str, grade: int) -> str:
        """Generate ASCII or structured text diagram"""
        diagram_prompt = f"""Create a simple text-based diagram or structured explanation for:

Concept: {concept}
Grade Level: {grade}
Visual Description: {prompt}

Requirements:
- Use simple ASCII art or structured text
- Clear labels and arrows (→, ↓, ↑)
- Easy to understand for Grade {grade} students
- Educational and informative

Provide the diagram:"""

        result = await self.router.execute_chat(
            prompt=diagram_prompt,
            system_prompt="You are an educational content creator specializing in visual learning.",
            temperature=0.7,
            max_tokens=500
        )
        
        return result['text']
