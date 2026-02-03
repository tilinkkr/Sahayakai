"""
OpenAI Provider Implementation
Implements GPT-4 and GPT-3.5 for chat completion
"""
import os
import asyncio
from typing import Dict, Optional
from .base_provider import BaseProvider

try:
    from openai import AsyncOpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    print("⚠️ openai package not installed. OpenAI provider will not work.")

class OpenAIProvider(BaseProvider):
    """OpenAI GPT provider implementation"""
    
    def __init__(self, provider_id: str, config: Dict):
        super().__init__(provider_id, config)
        
        if not OPENAI_AVAILABLE:
            raise ImportError("openai package not installed")
        
        # Get API key
        api_key = os.getenv('OPENAI_API_KEY')
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")
        
        # Initialize client
        self.client = AsyncOpenAI(api_key=api_key)
        self.model_name = config.get('model', 'gpt-3.5-turbo')
    
    async def chat_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None
    ) -> Dict:
        """Execute chat completion with OpenAI"""
        
        # Build messages
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        try:
            # Call OpenAI API
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=messages,
                temperature=temperature or self.temperature,
                max_tokens=max_tokens or self.max_tokens,
                timeout=self.timeout
            )
            
            # Extract response
            choice = response.choices[0]
            text = choice.message.content
            finish_reason = choice.finish_reason
            tokens_used = response.usage.total_tokens
            
            return {
                'text': text,
                'finish_reason': finish_reason,
                'tokens_used': tokens_used,
                'model': self.model_name
            }
            
        except Exception as e:
            # Re-raise with provider context
            raise Exception(f"OpenAI API error: {str(e)}")
    
    async def generate_image(
        self,
        prompt: str,
        size: str = "1024x1024"
    ) -> Dict:
        """Generate image with DALL-E (if needed)"""
        try:
            response = await self.client.images.generate(
                model="dall-e-3",
                prompt=prompt,
                size=size,
                quality="standard",
                n=1
            )
            
            image_url = response.data[0].url
            
            return {
                'image_data': image_url,  # URL, not base64
                'format': 'url',
                'size': size
            }
            
        except Exception as e:
            raise Exception(f"DALL-E API error: {str(e)}")
