"""
Provider Configuration
Defines all available AI providers and their settings
"""

PROVIDERS = {
    "gemini_flash": {
        "name": "Gemini Flash",
        "type": "chat",
        "priority": 1,  # Set as primary
        "max_tokens": 8192,
        "temperature": 0.7,
        "timeout": 20,
        "retry_after_failure": 180,  # 3 min cooldown
        "model": "gemini-1.5-flash",
        "enabled": True
    },
    "gemini_pro": {
        "name": "Gemini Pro",
        "type": "chat",
        "priority": 2,  # Set as fallback
        "max_tokens": 8192,
        "temperature": 0.7,
        "timeout": 30,
        "retry_after_failure": 300,  # 5 min cooldown
        "model": "gemini-pro",
        "enabled": True
    },
    # OpenAI providers disabled (no API key)
    # Uncomment and add OPENAI_API_KEY to .env to enable
    # "gpt4": {
    #     "name": "GPT-4 Turbo",
    #     "type": "chat",
    #     "priority": 3,
    #     "max_tokens": 4096,
    #     "temperature": 0.7,
    #     "timeout": 30,
    #     "retry_after_failure": 300,
    #     "model": "gpt-4-turbo-preview",
    #     "enabled": False
    # },
    # "gpt35": {
    #     "name": "GPT-3.5 Turbo",
    #     "type": "chat",
    #     "priority": 4,
    #     "max_tokens": 4096,
    #     "temperature": 0.7,
    #     "timeout": 20,
    #     "retry_after_failure": 180,
    #     "model": "gpt-3.5-turbo",
    #     "enabled": False
    # }
}

def get_provider_config(provider_id: str) -> dict:
    """Get configuration for a specific provider"""
    return PROVIDERS.get(provider_id, {})

def get_chat_providers() -> list:
    """Get all enabled chat providers sorted by priority"""
    chat_providers = [
        (pid, config) 
        for pid, config in PROVIDERS.items() 
        if config.get('type') == 'chat' and config.get('enabled', True)
    ]
    return sorted(chat_providers, key=lambda x: x[1]['priority'])

