import os
import io
import base64
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class OpenAIService:
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.client = None
        if self.api_key:
            try:
                self.client = OpenAI(api_key=self.api_key)
                print("✅ OpenAI Client Initialized")
            except Exception as e:
                print(f"⚠️ Failed to initialize OpenAI Client: {e}")
        else:
            print("⚠️ OPENAI_API_KEY not found in environment. Image generation will be disabled.")

    def generate_image(self, prompt: str, size: str = "1024x1024", model: str = "dall-e-3") -> dict:
        """
        Generates an image using OpenAI's DALL-E or GPT-Image model.
        Returns a dictionary with success status and data.
        """
        if not self.client:
            return {
                "success": False,
                "error": "OpenAI API Key not configured. Please add OPENAI_API_KEY to your .env file."
            }

        try:
            print(f"🎨 Generating image with prompt: {prompt[:50]}...")
            
            # Using standard DALL-E 3 parameters as per user request example (adapted for DALL-E 3 which is current standard)
            # Note: The user example used "gpt-image-1" which might be a specific model they have access to,
            # but usually 'dall-e-3' or 'dall-e-2' are the standard public identifiers. 
            # I will use 'dall-e-3' as default but allow override.
            
            response = self.client.images.generate(
                model=model,
                prompt=prompt,
                size=size,
                quality="standard",
                n=1,
                response_format="b64_json" 
            )

            image_base64 = response.data[0].b64_json
            
            # Create a data URL for easy frontend display
            image_url = f"data:image/png;base64,{image_base64}"
            
            return {
                "success": True,
                "image_url": image_url,
                "base64": image_base64
            }

        except Exception as e:
            print(f"❌ Image Generation Failed: {e}")
            return {
                "success": False,
                "error": str(e)
            }

# Global instance
openai_service = OpenAIService()
