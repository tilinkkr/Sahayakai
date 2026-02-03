"""
Updated FastAPI Endpoint Example
Using the new AI Provider Router system
"""

# Add these imports at the top of fastapi_endpoint.py
import sys
import os

# Add parent directory to path to import providers and agents
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from providers import AIProviderRouter
from agents import ConceptExplainerAgent, ImageGenerationAgent

# Initialize router and agents (singleton pattern)
ai_router = AIProviderRouter()
concept_agent = ConceptExplainerAgent(ai_router)
image_agent = ImageGenerationAgent(ai_router)

# Example updated endpoint
@app.post("/learning/concept")
async def explain_concept_v2(
    concept: str = Form(...),
    grade: int = Form(...),
    language: str = Form("english"),
    curriculum_type: str = Form("ncert"),
    user_id: str = Form("default_user"),
    session_id: Optional[str] = Form(None)
):
    """
    Explain a concept using the new AI Provider Router
    with automatic fallback and agentic execution
    """
    try:
        # Execute agentic pipeline
        result = await concept_agent.explain_concept(
            concept=concept,
            grade=grade,
            language=language,
            curriculum_type=curriculum_type,
            rag_search_func=None  # TODO: Integrate RAG search if available
        )
        
        # Generate image (non-blocking, returns immediately with fallback)
        image_result = await image_agent.generate_diagram(
            prompt=result['visual_prompt'],
            concept=concept,
            grade=grade
        )
        
        # Build response
        response = {
            "text": result['definition'],
            "analogy": result.get('analogy', ''),
            "vernacular": result.get('vernacular', ''),
            "visual_prompt": result.get('visual_prompt', ''),
            "visual_type": image_result['type'],
            "visual_data": image_result['data'],
            "source": result['source'],
            "curriculum_found": result.get('curriculum_found', False),
            "session_id": session_id or str(uuid.uuid4()),
            "_metadata": {
                "grade": grade,
                "language": language,
                "curriculum_type": curriculum_type
            }
        }
        
        return response
        
    except Exception as e:
        print(f"❌ Concept explanation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/provider-health")
async def get_provider_health():
    """Get health status of all AI providers"""
    return ai_router.get_health_status()


@app.post("/api/provider-health/reset/{provider_id}")
async def reset_provider_health(provider_id: str):
    """Manually reset provider health"""
    try:
        ai_router.reset_provider_health(provider_id)
        return {"message": f"Reset health for {provider_id}"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
