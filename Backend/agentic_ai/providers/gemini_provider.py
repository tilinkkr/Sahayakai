"""
Gemini Provider Implementation
Implements Gemini Pro for chat and Gemini Image for generation
"""
import os
import asyncio
from typing import Dict, Optional
from .base_provider import BaseProvider

try:
    import google.generativeai as genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False
    print("⚠️ google-generativeai not installed. Gemini provider will not work.")

class GeminiProvider(BaseProvider):
    """Gemini Pro provider implementation"""
    
    def __init__(self, provider_id: str, config: Dict):
        super().__init__(provider_id, config)
        
        if not GENAI_AVAILABLE:
            raise ImportError("google-generativeai package not installed")
        
        # Configure API keys (Support Rotation)
        self.api_keys = []
        
        # 1. Load from Pool (Priority)
        pool_str = os.getenv('GOOGLE_API_KEY_POOL')
        if pool_str:
            # Split by comma and strip whitespace
            self.api_keys.extend([k.strip() for k in pool_str.split(',') if k.strip()])
            
        # 2. Fallback to individual keys if pool is empty or missing specific keys
        primary_key = os.getenv('GOOGLE_API_KEY') or os.getenv('GEMINI_API_KEY')
        if primary_key and primary_key not in self.api_keys:
            self.api_keys.append(primary_key)
            
        backup_key = os.getenv('GOOGLE_API_KEY_BACKUP')
        if backup_key and backup_key not in self.api_keys:
            self.api_keys.append(backup_key)
            
        if not self.api_keys:
            raise ValueError("No API keys found. Set GOOGLE_API_KEY_POOL or GOOGLE_API_KEY.")
        
        # Initial config with first key
        print(f"✅ GeminiProvider: Loaded {len(self.api_keys)} API keys for rotation.")
        genai.configure(api_key=self.api_keys[0])
        
        # Initialize model
        self.model_name = config.get('model', 'gemini-pro')
        self.model = genai.GenerativeModel(self.model_name)
    
    async def chat_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None
    ) -> Dict:
        """Execute chat completion with Gemini (supports key rotation)"""
        
        # Combine system and user prompts
        full_prompt = prompt
        if system_prompt:
            full_prompt = f"{system_prompt}\n\n{prompt}"
        
        # Generation config
        generation_config = {
            'temperature': temperature or self.temperature,
            'max_output_tokens': max_tokens or self.max_tokens,
        }
        
        last_error = None
        
        # Try each API key in sequence
        for i, api_key in enumerate(self.api_keys):
            try:
                # Re-configure if using backup or retrying
                if i > 0:
                    print(f"🔄 Switching to Backup Key #{i}...")
                    genai.configure(api_key=api_key)
                
                # Generate content (sync call, wrap in executor for async)
                loop = asyncio.get_event_loop()
                response = await loop.run_in_executor(
                    None,
                    lambda: self.model.generate_content(
                        full_prompt,
                        generation_config=generation_config
                    )
                )
                
                # Extract text
                text = response.text if hasattr(response, 'text') else ''
                
                # Get token count if available
                tokens_used = 0
                if hasattr(response, 'usage_metadata'):
                    tokens_used = response.usage_metadata.total_token_count
                
                return {
                    'text': text,
                    'finish_reason': 'stop',
                    'tokens_used': tokens_used,
                    'model': self.model_name
                }
                
            except Exception as e:
                error_msg = str(e)
                last_error = e
                
                # Check for Quota/Rate Limit errors to trigger rotation
                # 429: Resource Exhausted or "429" in message
                if "429" in error_msg or "ResourceExhausted" in error_msg or "quota" in error_msg.lower():
                    print(f"⚠️ Quota exceeded on Key #{i}. Trying next key...")
                    continue
                else:
                    # Non-quota error (e.g., bad request), don't retry with other keys
                    raise Exception(f"Gemini API error: {str(e)}")
                    
        # If all keys failed
        raise Exception(f"All API keys exhausted. Last error: {str(last_error)}")
    
    async def generate_image(
        self,
        prompt: str,
        size: str = "1024x1024"
    ) -> Dict:
        """Generate image with Gemini (if available)"""
        # Note: Gemini image generation may require different model
        # This is a placeholder for future implementation
        raise NotImplementedError("Gemini image generation not yet implemented")
