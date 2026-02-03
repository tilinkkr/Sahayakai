"""
Simple Test Endpoint for Concept Explanation
Tests if the backend is accessible and Gemini API works
"""
from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

# Load env vars from current directory
load_dotenv()

# Simple test app
app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health():
    return {"status": "ok", "message": "Test server running"}

@app.post("/learning/concept")
async def test_concept(
    concept: str = Form(...),
    grade: str = Form(...),  # Accept string to separate type conversion error
    language: str = Form("english"),
    curriculum_type: str = Form("ncert")
):
    """Simple test endpoint"""
    print(f"📥 Received Request: concept='{concept}', grade='{grade}', language='{language}', type='{curriculum_type}'")
    try:
        # Import Gemini
        import google.generativeai as genai
        
        # Convert grade manually
        try:
            grade_int = int(float(grade))
        except:
            grade_int = 6
        import google.generativeai as genai
        
        # Configure
        api_key = os.getenv('GOOGLE_API_KEY')
        if not api_key:
            return {
                "response": "ERROR: GOOGLE_API_KEY not set",
                "source": "error",
                "curriculum_found": False
            }
        
        genai.configure(api_key=api_key)
        
        # DYNAMIC MODEL DISCOVERY
        # The user's key supports specific models. Let's find one that works.
        target_model = None
        
        # 1. Preferred models
        preferred = ['models/gemini-1.5-flash', 'models/gemini-1.5-pro', 'models/gemini-pro']
        
        available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        print(f"📋 Available Models: {available_models}")
        
        # Check preferences first
        for p in preferred:
            if p in available_models:
                target_model = p
                break
        
        # Fallback to ANY valid model
        if not target_model and available_models:
            target_model = available_models[0]
            
        if not target_model:
            raise Exception("No 'generateContent' models available for this API key.")
            
        # Clean the model name for instantiation (remove 'models/' prefix if needed, though usually accepted)
        # Actually, genai.GenerativeModel accepts 'models/...' or just '...'
        
        print(f"🎯 Selected Model: {target_model}")
        
        try:
            model = genai.GenerativeModel(target_model)
            response = model.generate_content(f"""You are an expert educational AI. Explain the concept of "{concept}" for a Grade {grade} student in {language}.
            
            STRICT FORMAT REQUIRED:
            Please provide the output in exactly 4 distinct sections separated by double newlines.
            
            Section 1: Definition
            - A clear, simple definition suitable for Grade {grade}.
            - 2-3 key points.
            
            Section 2: Analogy
            - A creative, real-world analogy to make it stick.
            - Start with "Imagine..." or "It's like...".
            
            Section 3: Vernacular / Simple Explanation
            - Explain it as if talking to a friend in simple {language}.
            - Removes all jargon.
            
            Section 4: Visual Prompt
            - A text description for an image that would explain this concept.
            
            Do NOT use labels like "Section 1:". Just provide the content separated by double newlines.
            """)
            
            print(f"✅ Success! Response generated.")
            
            # --- START OPENAI IMAGE GENERATION ---
            # Extract Visual Prompt (Section 4)
            # The prompt format guarantees 4 sections separated by double newlines
            sections = response.text.split('\n\n')
            
            image_result = None
            if len(sections) >= 4:
                # The visual prompt is the last section
                visual_prompt = sections[-1].strip()
                # Clean up any "Section 4:" prefix if model hallucinated it
                if visual_prompt.lower().startswith("section 4"):
                    visual_prompt = visual_prompt.split(":", 1)[1].strip()
                
                # Import here to avoid circular dependency issues if any
                from openai_service import openai_service
                
                # Generate Image
                image_result = openai_service.generate_image(visual_prompt)
            else:
                print("⚠️ Could not extract visual prompt correctly. Sections found:", len(sections))

            # --- END OPENAI IMAGE GENERATION ---

            return {
                "response": response.text,
                "concept": concept,
                "grade": grade,
                "language": language,
                "source": target_model,
                "curriculum_found": False,
                "image_data": image_result # Return image data
            }
        except Exception as mk_err:
            print(f"❌ CRITICAL ERROR with {target_model}: {mk_err}")
            raise mk_err


        
    except Exception as e:
        return {
            "response": f"Error: {str(e)}",
            "source": "error",
            "curriculum_found": False
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)
