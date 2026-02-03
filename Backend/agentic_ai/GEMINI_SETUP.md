# Gemini-Only Configuration Guide

## Quick Setup (Gemini Only)

### 1. Get Gemini API Key
1. Go to https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy your API key

### 2. Configure Environment
```bash
cd Backend/agentic_ai/root_agent
cp .env.example .env
```

Edit `.env` and add your key:
```bash
GOOGLE_API_KEY=AIzaSy...your_actual_key_here
```

### 3. Install Dependencies
```bash
pip install google-generativeai
```

### 4. Test Configuration
```python
import os
from providers import AIProviderRouter

# Set API key
os.environ['GOOGLE_API_KEY'] = ''

# Initialize router
router = AIProviderRouter()

# Test
result = await router.execute_chat("Explain photosynthesis")
print(result['text'])
print(f"Provider used: {result['provider']}")  # Should be 'gemini_pro'
```

## Available Gemini Models

### Primary: Gemini Pro
- Model: `gemini-pro`
- Priority: 1
- Max tokens: 8,192
- Best for: Complex explanations, detailed content

### Fallback: Gemini Flash
- Model: `gemini-1.5-flash`
- Priority: 2
- Max tokens: 8,192
- Best for: Quick responses, simple tasks

## Fallback Chain (Gemini Only)

```
Request → Gemini Pro (primary)
              ↓ (if fails)
          Gemini Flash (fallback)
              ↓ (if fails)
          Error (no more providers)
```

## Adding OpenAI Later (Optional)

If you want to add OpenAI as additional fallback:

1. Get OpenAI API key from https://platform.openai.com/api-keys

2. Add to `.env`:
```bash
OPENAI_API_KEY=sk-...your_openai_key
ENABLE_OPENAI=true
```

3. Install OpenAI package:
```bash
pip install openai
```

4. Uncomment OpenAI providers in `providers/config.py`

## Troubleshooting

### "No providers initialized"
- Check if `GOOGLE_API_KEY` is set in `.env`
- Verify API key is valid
- Ensure `google-generativeai` is installed

### "Gemini provider not available"
- Install: `pip install google-generativeai`
- Check Python version (3.8+)

### "All chat providers failed"
- Check API key validity
- Check internet connection
- Verify Gemini API quota

## Cost Optimization (Gemini Only)

Gemini pricing (as of 2024):
- Gemini Pro: Free tier available
- Gemini Flash: Even cheaper/faster

Tips:
- Use Flash for simple tasks
- Cache common queries
- Implement request deduplication
