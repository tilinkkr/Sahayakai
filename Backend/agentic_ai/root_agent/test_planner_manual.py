import asyncio
import os
import sys

# Add the current directory to sys.path to ensure imports work
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from agent import root_agent
from planner_wrapper import PlannerWrapper

async def main():
    print("🤖 Initializing Planner Wrapper...")
    planner = PlannerWrapper(dispatcher_agent=root_agent)
    
    # Complex query that requires multiple tools (Fact + Visual)
    user_query = "What is the capital of India and show me a diagram of its flag."
    print(f"\n👤 User Query: '{user_query}'")
    
    print("\n🔄 Executing Plan...")
    try:
        response = await planner.execute_plan(
            user_query=user_query, 
            original_user_id="test_user", 
            original_session_id="test_session"
        )
        
        print("\n✅ Final Aggregated Response:")
        print("--------------------------------------------------")
        print(response)
        print("--------------------------------------------------")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
