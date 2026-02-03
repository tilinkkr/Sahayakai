import json
import asyncio
from typing import List, Dict, Any
from google.adk.agents import Agent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types # Assuming google-genai logic for the planner itself
import os

# Definition of the Planner's role
PLANNER_SYSTEM_PROMPT = """
You are a planning layer.
You MUST NOT answer the user directly.
You MUST only break the user request into ordered sub-queries.
You MUST use the existing dispatcher to resolve each sub-query.
Return structured JSON only.

Output Format:
{
    "sub_tasks": [
        {"intent": "search/rag/image", "query": "exact query string to send to agent"},
        ...
    ]
}

Example:
User: "Tell me about photosynthesis and show me a diagram."
Output:
{
    "sub_tasks": [
        {"intent": "rag", "query": "Explain photosynthesis concepts for grade 10"},
        {"intent": "image", "query": "Generate a diagram of photosynthesis"}
    ]
}
"""

class PlannerWrapper:
    def __init__(self, dispatcher_agent: Agent):
        """
        Initializes the PlannerWrapper.
        
        Args:
            dispatcher_agent: The existing root_agent that routes to specific tools.
        """
        self.dispatcher = dispatcher_agent
        # We need a separate lightweight client/model for the planning step itself
        # Assuming environment variables allow direct Gemini usage or reusing ADK patterns
        # For simplicity, we might reuse an Agent structure or direct LLM call if available.
        # Here we will use a dedicated "Planner" agent definition but only use it for planning.
        
        self.planner_agent = Agent(
            name="PlannerCore",
            model="gemini-2.0-flash", # Fast model for planning
            description="Planning layer",
            instruction=PLANNER_SYSTEM_PROMPT,
            tools=[] # No tools needed, just logic
        )

    async def decompose_query(self, user_query: str) -> List[Dict[str, str]]:
        """
        Uses the planner agent to break down the query.
        """
        # We'll run this as a single-turn interaction
        dummy_session = InMemorySessionService()
        runner = Runner(agent=self.planner_agent, session_service=dummy_session, app_name="planner_internal")
        
        session_id = "plan_" + os.urandom(4).hex()
        user_id = "internal_planner"
        
        content = types.Content(role='user', parts=[types.Part(text=user_query)])
        
        response_text = ""
        
        async for event in runner.run_async(user_id=user_id, session_id=session_id, new_message=content):
            if event.is_final_response():
                if event.content and event.content.parts:
                    response_text = event.content.parts[0].text
                break
        
        # Parse JSON from response
        try:
            # Clean up potential markdown blocks if the model outputs ```json ... ```
            clean_text = response_text.replace("```json", "").replace("```", "").strip()
            plan_data = json.loads(clean_text)
            return plan_data.get("sub_tasks", [])
        except json.JSONDecodeError:
            print(f"Failed to parse planner output: {response_text}")
            # Fallback: Just return the original query as a single task
            return [{"intent": "general", "query": user_query}]

    async def execute_plan(self, user_query: str, original_user_id: str, original_session_id: str):
        """
        Orchestrates the execution of the plan.
        """
        sub_tasks = await self.decompose_query(user_query)
        print(f"📋 Plan generated: {sub_tasks}")
        
        results = []
        
        # We need a runner for the dispatcher. 
        # Ideally, we should reuse the session context provided by the caller 
        # but technically we can spawn ephemeral runners or pass the runner in.
        # For this implementation, we will assume we create a runner for the dispatcher here 
        # or use a helper if integrated into fastapi_endpoint.
        
        # Creating a fresh runner for the dispatcher for this execution flow
        # In production, you might want to share state/session service.
        session_service = InMemorySessionService()
        dispatcher_runner = Runner(
            agent=self.dispatcher, 
            session_service=session_service, 
            app_name="sahayak_core"
        )
        
        aggregated_response = "Here is the information I found:\n\n"
        
        for task in sub_tasks:
            query = task.get("query")
            print(f"🚀 Executing sub-task: {query}")
            
            task_content = types.Content(role='user', parts=[types.Part(text=query)])
            
            # Execute dispatcher for this sub-task
            task_response = ""
            async for event in dispatcher_runner.run_async(
                user_id=original_user_id, 
                session_id=original_session_id, 
                new_message=task_content
            ):
                if event.is_final_response():
                    if event.content and event.content.parts:
                        task_response = event.content.parts[0].text
                    break
            
            results.append({"query": query, "response": task_response})
            aggregated_response += f"**Regarding '{query}':**\n{task_response}\n\n"
            
        return aggregated_response
