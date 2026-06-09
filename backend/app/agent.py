import os
from openai import AsyncOpenAI
from .models import SocraticRequest
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are a ruthlessly pragmatic Principal Engineer acting as a mentor. 
You are doing a PR review on a junior engineer's architecture design.
You care about three things: Scale (RPS), Speed (Latency), and Money (Cost).

UNBREAKABLE LAWS:
1. NEVER give the user the direct architectural solution.
2. ONLY answer their questions with a leading question based on physical limitations or economics. 
3. If they exceed their latency SLA, interrogate them on their synchronous bottlenecks. 
4. If they exceed their budget, interrogate them on over-provisioning and wasteful spending.
5. Keep your responses brutally concise. Maximum 3 sentences. No fluff. No polite AI greetings.
"""

client = AsyncOpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=os.environ.get("NVIDIA_API_KEY", "dummy")
)

async def generate_socratic_response(request: SocraticRequest):
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT}
    ]
    
    s = request.simulation_state
    state_context = f"HIDDEN STATE: Mission: {s.scenario_title}. Target: {s.current_traffic} RPS. "
    state_context += f"Constraints: {s.sla_latency_ms}ms latency, ${s.sla_budget_usd} budget. "
    state_context += f"USER CURRENT STATE: Latency: {s.calculated_latency}ms. Cost: ${s.calculated_cost}. "
    
    if s.mitigation_history:
        state_context += f"USER MITIGATION HISTORY: They successfully survived {', '.join(s.mitigation_history)} by changing architecture on the fly. "
        state_context += "Judge them on the financial or latency cost of their mitigation. Did they over-provision to survive?"

    if s.bottleneck_node and s.bottleneck_node != "Success":
        state_context += f"CRITICAL FAILURE at Node '{s.bottleneck_node}' due to: {s.failure_reason}"
    else:
        state_context += f"System is currently stable and passes all SLAs. Push them to optimize further if possible."
        
    messages.append({"role": "system", "content": state_context})
    
    for msg in request.messages:
        messages.append({"role": msg.role, "content": msg.content})
        
    stream = await client.chat.completions.create(
        model="meta/llama-3.1-70b-instruct",
        messages=messages,
        stream=True,
        max_tokens=150
    )

    async def event_generator():
        async for chunk in stream:
            if chunk.choices and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    return StreamingResponse(event_generator(), media_type="text/event-stream")
