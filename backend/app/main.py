from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import GraphPayload, SimulationResult, SocraticRequest, TutorRequest
from .engine import evaluate_graph
from .agent import generate_socratic_response
from .chaos_agent import evaluate_chaos
from .tutor_agent import generate_tutor_response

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

@app.post("/api/tutor-chat")
async def tutor_chat(request: TutorRequest):
    return await generate_tutor_response(request)
