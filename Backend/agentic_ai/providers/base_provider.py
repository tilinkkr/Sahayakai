"""
Base Provider Interface
Defines the contract for all AI providers
"""
from abc import ABC, abstractmethod
from typing import Dict, Optional, List

class BaseProvider(ABC):
    """Abstract base class for AI providers"""
    
    def __init__(self, provider_id: str, config: Dict):
        self.provider_id = provider_id
        self.config = config
        self.name = config.get('name', provider_id)
        self.timeout = config.get('timeout', 30)
        self.max_tokens = config.get('max_tokens', 2048)
        self.temperature = config.get('temperature', 0.7)
    
    @abstractmethod
    async def chat_completion(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None
    ) -> Dict:
        """
        Execute chat completion
        
        Returns:
            {
                'text': str,
                'finish_reason': str,
                'tokens_used': int,
                'model': str
            }
        """
        pass
    
    @abstractmethod
    async def generate_image(
        self,
        prompt: str,
        size: str = "1024x1024"
    ) -> Dict:
        """
        Generate image
        
        Returns:
            {
                'image_data': str (base64),
                'format': str,
                'size': str
            }
        """
        pass
    
    def get_info(self) -> Dict:
        """Get provider information"""
        return {
            'provider_id': self.provider_id,
            'name': self.name,
            'type': self.config.get('type', 'chat'),
            'priority': self.config.get('priority', 999),
            'max_tokens': self.max_tokens,
            'timeout': self.timeout
        }
