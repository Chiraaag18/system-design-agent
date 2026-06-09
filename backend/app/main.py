from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import GraphPayload, SimulationResult, SocraticRequest
from .engine import evaluate_graph
from .agent import generate_socratic_response
from .chaos_agent import evaluate_chaos

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/simulate", response_model=SimulationResult)
async def simulate(payload: GraphPayload):
    return evaluate_graph(payload)

@app.post("/api/chat")
async def chat(request: SocraticRequest):
    return await generate_socratic_response(request)

@app.post("/api/chaos-eval")
async def chaos_eval(payload: GraphPayload):
    disaster = await evaluate_chaos(payload)
    if disaster:
        return disaster.dict()
    return {}
