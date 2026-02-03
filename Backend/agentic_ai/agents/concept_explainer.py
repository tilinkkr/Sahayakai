"""
Concept Explainer Agent
Agentic pipeline for explaining concepts with independent task execution
"""
import asyncio
from typing import Dict, Optional
from providers.ai_router import AIProviderRouter

class ConceptExplainerAgent:
    """
    Multi-step agentic execution for concept explanation
    Each step can fail independently without blocking others
    """
    
    def __init__(self, router: AIProviderRouter):
        self.router = router
    
    async def explain_concept(
        self,
        concept: str,
        grade: int,
        language: str = "English",
        curriculum_type: str = "ncert",
        rag_search_func = None
    ) -> Dict:
        """
        Execute multi-step concept explanation pipeline
        
        Steps:
        1. Search curriculum (RAG) - if available
        2. Generate definition
        3. Generate analogy
        4. Translate to vernacular
        5. Generate visual prompt
        
        Returns partial results even if some steps fail
        """
        results = {
            'concept': concept,
            'grade': grade,
            'language': language,
            'curriculum_type': curriculum_type
        }
        
        # Step 1: Try RAG search first (if function provided)
        if rag_search_func:
            try:
                rag_result = await rag_search_func(concept, grade, curriculum_type)
                if rag_result.get('found'):
                    results['definition'] = rag_result['text']
                    results['source'] = 'curriculum'
                    results['curriculum_found'] = True
                else:
                    # RAG didn't find it, will use LLM
                    results['curriculum_found'] = False
            except Exception as e:
                print(f"⚠️ RAG search failed: {e}")
                results['curriculum_found'] = False
        else:
            results['curriculum_found'] = False
        
        # Step 2: Generate definition (if not from RAG)
        if 'definition' not in results:
            try:
                results['definition'] = await self._generate_definition(concept, grade, language)
                results['source'] = 'llm'
            except Exception as e:
                print(f"❌ Definition generation failed: {e}")
                results['definition'] = f"Unable to explain {concept} at this time."
                results['source'] = 'fallback'
        
        # Step 3: Generate analogy (independent, non-blocking)
        try:
            results['analogy'] = await self._generate_analogy(concept, grade, language)
        except Exception as e:
            print(f"⚠️ Analogy generation failed: {e}")
            results['analogy'] = ""
        
        # Step 4: Translate to vernacular (independent, non-blocking)
        if language.lower() != 'english':
            try:
                results['vernacular'] = await self._translate_vernacular(
                    results['definition'], 
                    language
                )
            except Exception as e:
                print(f"⚠️ Translation failed: {e}")
                results['vernacular'] = results['definition']  # Fallback to original
        else:
            results['vernacular'] = results['definition']
        
        # Step 5: Generate visual prompt (independent, non-blocking)
        try:
            results['visual_prompt'] = await self._generate_visual_prompt(concept, grade)
        except Exception as e:
            print(f"⚠️ Visual prompt generation failed: {e}")
            results['visual_prompt'] = f"Educational diagram explaining {concept} for Grade {grade} students"
        
        return results
    
    async def _generate_definition(self, concept: str, grade: int, language: str) -> str:
        """Generate concept definition"""
        prompt = f"""Explain the concept of "{concept}" for Grade {grade} students.

Requirements:
- Use simple, age-appropriate language
- Provide a clear definition
- Include 2-3 key points
- Keep it concise (3-4 sentences)
- Language: {language}

Respond in {language} language only."""

        result = await self.router.execute_chat(
            prompt=prompt,
            system_prompt="You are Sahayak, a helpful educational AI assistant for teachers.",
            temperature=0.7,
            max_tokens=500
        )
        
        return result['text']
    
    async def _generate_analogy(self, concept: str, grade: int, language: str) -> str:
        """Generate simple analogy"""
        prompt = f"""Create a simple, relatable analogy to explain "{concept}" to Grade {grade} students.

Requirements:
- Use everyday objects or experiences
- Make it memorable and fun
- Keep it short (2-3 sentences)
- Language: {language}

Respond in {language} language only."""

        result = await self.router.execute_chat(
            prompt=prompt,
            system_prompt="You are a creative teacher who makes learning fun.",
            temperature=0.8,
            max_tokens=300
        )
        
        return result['text']
    
    async def _translate_vernacular(self, text: str, language: str) -> str:
        """Translate to target language"""
        prompt = f"""Translate the following text to {language}. Maintain the educational tone and clarity.

Text: {text}

Respond ONLY with the translation, nothing else."""

        result = await self.router.execute_chat(
            prompt=prompt,
            temperature=0.3,
            max_tokens=1000
        )
        
        return result['text']
    
    async def _generate_visual_prompt(self, concept: str, grade: int) -> str:
        """Generate image prompt for diagram"""
        prompt = f"""Generate a detailed image prompt for creating an educational diagram that explains "{concept}" to Grade {grade} students.

Requirements:
- Describe a clear, simple diagram
- Suitable for classroom use
- Educational and informative
- No text in the image
- Focus on visual representation

Respond with just the image prompt."""

        result = await self.router.execute_chat(
            prompt=prompt,
            temperature=0.7,
            max_tokens=200
        )
        
        return result['text']
