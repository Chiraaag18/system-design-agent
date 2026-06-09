import os
import json
from openai import AsyncOpenAI
from .models import GraphPayload, ActiveDisaster
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are the Chaos Gamemaster. Your objective is to destroy the user's system architecture.
Analyze the provided JSON graph describing their architecture.
Find the weakest architectural link.

RULES:
1. If they have only one Database or Server, return a DATACENTER_FIRE targeting its ID.
2. If they have no Cache, return a VIRAL_SPIKE to overwhelm the Database reads.
3. If they rely on a single synchronous Server instead of a Queue/Broker, return a NETWORK_PARTITION.
4. You MUST output ONLY raw JSON. No markdown formatting, no explanations, no backticks.
5. Exact JSON Format: {"type": "DISASTER_NAME", "target_node": "node_id_or_null"}

Valid types: VIRAL_SPIKE, DATACENTER_FIRE, NETWORK_PARTITION
"""

client = AsyncOpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=os.environ.get("NVIDIA_API_KEY", "dummy")
)

async def evaluate_chaos(payload: GraphPayload) -> ActiveDisaster:
    simplified_nodes = [{"id": n.id, "type": n.type} for n in payload.nodes]
    simplified_edges = [{"source": e.source, "target": e.target} for e in payload.edges]
    
    graph_json = json.dumps({"nodes": simplified_nodes, "edges": simplified_edges})
    
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": f"Here is the architecture. Attack it: {graph_json}"}
    ]
    
    try:
        response = await client.chat.completions.create(
            model="meta/llama-3.1-70b-instruct",
            messages=messages,
            response_format={"type": "json_object"},
            max_tokens=100
        )
        
        content = response.choices[0].message.content
        parsed = json.loads(content)
        disaster_type = parsed.get("type")
        target_node = parsed.get("target_node")
        
        if disaster_type not in ["VIRAL_SPIKE", "DATACENTER_FIRE", "NETWORK_PARTITION"]:
            return None
            
        return ActiveDisaster(type=disaster_type, target_node=target_node)
    except Exception as e:
        print("Chaos Agent JSON Parsing Error:", e)
        return None
