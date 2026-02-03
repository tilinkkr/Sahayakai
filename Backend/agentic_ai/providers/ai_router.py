"""
AI Provider Router
Main orchestration layer with automatic fallback
"""
import time
import asyncio
from typing import Dict, Optional, List
from .health_tracker import ProviderHealthTracker
from .error_classifier import classify_error, should_retry, ProviderError
from .config import PROVIDERS, get_chat_providers

# Import providers
try:
    from .gemini_provider import GeminiProvider
    GEMINI_AVAILABLE = True
except ImportError as e:
    print(f"⚠️ Gemini provider not available: {e}")
    GeminiProvider = None
    GEMINI_AVAILABLE = False

try:
    from .openai_provider import OpenAIProvider
    OPENAI_AVAILABLE = True
except ImportError as e:
    print(f"ℹ️ OpenAI provider not available (optional): {e}")
    OpenAIProvider = None
    OPENAI_AVAILABLE = False


class AIProviderRouter:
    """
    Routes AI requests to available providers with automatic fallback
    """
    
    def __init__(self):
        self.health_tracker = ProviderHealthTracker()
        self.providers = self._initialize_providers()
    
    def _initialize_providers(self) -> Dict:
        """Initialize all provider instances"""
        providers = {}
        
        for provider_id, config in PROVIDERS.items():
            # Skip disabled providers
            if not config.get('enabled', True):
                print(f"ℹ️ Provider {provider_id} is disabled")
                continue
            
            try:
                if provider_id.startswith('gemini'):
                    if not GEMINI_AVAILABLE:
                        print(f"⚠️ Skipping {provider_id} (Gemini not available)")
                        continue
                    providers[provider_id] = GeminiProvider(provider_id, config)
                    print(f"✅ Initialized provider: {provider_id}")
                    
                elif provider_id.startswith('gpt'):
                    if not OPENAI_AVAILABLE:
                        print(f"ℹ️ Skipping {provider_id} (OpenAI not configured)")
                        continue
                    providers[provider_id] = OpenAIProvider(provider_id, config)
                    print(f"✅ Initialized provider: {provider_id}")
                else:
                    print(f"⚠️ Unknown provider type: {provider_id}")
                    
            except Exception as e:
                print(f"❌ Failed to initialize provider {provider_id}: {e}")
        
        if not providers:
            print("⚠️ WARNING: No providers initialized! Check your API keys.")
        else:
            print(f"✅ Total providers initialized: {len(providers)}")
        
        return providers
    
    def _get_available_providers(self, provider_type: str = "chat") -> List[str]:
        """Get healthy providers sorted by priority"""
        # Get all providers of the requested type
        provider_list = [
            (pid, config) 
            for pid, config in PROVIDERS.items() 
            if config.get('type') == provider_type and pid in self.providers
        ]
        
        # Filter by health
        healthy_providers = [
            pid for pid, _ in provider_list 
            if self.health_tracker.is_healthy(pid)
        ]
        
        # Sort by priority
        healthy_providers.sort(key=lambda pid: PROVIDERS[pid]['priority'])
        
        return healthy_providers
    
    async def execute_chat(
        self,
        prompt: str,
        system_prompt: Optional[str] = None,
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None
    ) -> Dict:
        """
        Execute chat completion with automatic fallback
        
        Returns:
            {
                'text': str,
                'finish_reason': str,
                'tokens_used': int,
                'provider': str,
                'latency_ms': int,
                'fallback_used': bool
            }
        """
        available_providers = self._get_available_providers("chat")
        
        if not available_providers:
            raise Exception("No healthy chat providers available")
        
        last_error = None
        primary_provider = available_providers[0]
        
        for attempt, provider_id in enumerate(available_providers):
            try:
                start_time = time.time()
                
                # Get provider instance
                provider = self.providers[provider_id]
                
                # Execute request
                result = await provider.chat_completion(
                    prompt=prompt,
                    system_prompt=system_prompt,
                    temperature=temperature,
                    max_tokens=max_tokens
                )
                
                latency_ms = int((time.time() - start_time) * 1000)
                
                # Update health (success)
                cooldown = PROVIDERS[provider_id].get('retry_after_failure', 300)
                self.health_tracker.update(provider_id, success=True, latency_ms=latency_ms, cooldown_seconds=cooldown)
                
                # Add metadata
                result['provider'] = provider_id
                result['latency_ms'] = latency_ms
                result['fallback_used'] = (provider_id != primary_provider)
                
                if result['fallback_used']:
                    print(f"✅ Chat completed via FALLBACK provider {provider_id} ({latency_ms}ms)")
                else:
                    print(f"✅ Chat completed via {provider_id} ({latency_ms}ms)")
                
                return result
                
            except Exception as e:
                latency_ms = int((time.time() - start_time) * 1000)
                
                # Classify error
                error = classify_error(e, provider=provider_id)
                
                # Update health (failure)
                cooldown = PROVIDERS[provider_id].get('retry_after_failure', 300)
                self.health_tracker.update(provider_id, success=False, latency_ms=latency_ms, cooldown_seconds=cooldown)
                
                # Log fallback event
                print(f"⚠️ Provider {provider_id} failed: {type(error).__name__} - {error.message}")
                
                # Check if we should retry with next provider
                if not should_retry(error):
                    raise error
                
                # If this was the last provider, raise the error
                if attempt == len(available_providers) - 1:
                    last_error = error
                    break
                
                print(f"🔄 Trying next provider...")
                last_error = error
                continue
        
        # All providers failed
        raise Exception(f"All chat providers failed. Last error: {last_error.message if last_error else 'Unknown'}")
    
    def get_health_status(self) -> Dict:
        """Get health status of all providers"""
        return self.health_tracker.get_all_health()
    
    def reset_provider_health(self, provider_id: str):
        """Manually reset provider health"""
        self.health_tracker.reset_provider(provider_id)
