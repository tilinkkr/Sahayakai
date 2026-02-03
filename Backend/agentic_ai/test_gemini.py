"""
Quick Test Script for Gemini API
Tests the AI Provider Router with your Gemini API key
"""
import os
import sys
import asyncio

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Import router
from providers import AIProviderRouter

async def test_gemini():
    """Test Gemini API connection"""
    print("=" * 60)
    print("🧪 Testing Gemini API Configuration")
    print("=" * 60)
    
    # Check API key
    api_key = os.getenv('GOOGLE_API_KEY')
    if not api_key:
        print("❌ ERROR: GOOGLE_API_KEY not found in .env file")
        return
    
    print(f"✅ API Key found: {api_key[:20]}...")
    print()
    
    # Initialize router
    print("📡 Initializing AI Provider Router...")
    try:
        router = AIProviderRouter()
        print()
    except Exception as e:
        print(f"❌ Router initialization failed: {e}")
        return
    
    # Check provider health
    print("🏥 Provider Health Status:")
    health = router.get_health_status()
    for provider_id, status in health.items():
        print(f"  {provider_id}: {status}")
    print()
    
    # Test chat completion
    print("💬 Testing Chat Completion...")
    print("   Prompt: 'Explain photosynthesis in 2 sentences'")
    print()
    
    try:
        result = await router.execute_chat(
            prompt="Explain photosynthesis in 2 sentences for a Grade 6 student.",
            system_prompt="You are a helpful teacher.",
            temperature=0.7,
            max_tokens=200
        )
        
        print("✅ SUCCESS!")
        print()
        print("📝 Response:")
        print("-" * 60)
        print(result['text'])
        print("-" * 60)
        print()
        print("📊 Metadata:")
        print(f"  Provider: {result['provider']}")
        print(f"  Latency: {result['latency_ms']}ms")
        print(f"  Tokens: {result.get('tokens_used', 'N/A')}")
        print(f"  Fallback used: {result['fallback_used']}")
        print()
        print("=" * 60)
        print("🎉 All tests passed! Your Gemini API is working!")
        print("=" * 60)
        
    except Exception as e:
        print(f"❌ Chat completion failed: {e}")
        print()
        print("Troubleshooting:")
        print("1. Check if API key is valid")
        print("2. Check internet connection")
        print("3. Verify Gemini API quota")
        return

if __name__ == "__main__":
    asyncio.run(test_gemini())
