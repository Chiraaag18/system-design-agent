from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ScenarioState(BaseModel):
    target_rps: int
    sla_latency_ms: int
    sla_budget_usd: float

class NodeState(BaseModel):
    id: str
    type: str
    data: Dict[str, Any]

class EdgeState(BaseModel):
    source: str
    target: str

class ActiveDisaster(BaseModel):
    type: str
    target_node: Optional[str] = None

class GraphPayload(BaseModel):
    nodes: List[NodeState]
    edges: List[EdgeState]
    scenario: Optional[ScenarioState] = None
    active_disaster: Optional[ActiveDisaster] = None

class SimulationResult(BaseModel):
    status: str
    bottleneck_node: Optional[str] = None
    failure_reason: Optional[str] = None
    current_traffic: int = 0
    calculated_cost: float = 0.0
    calculated_latency: float = 0.0
    active_disaster: Optional[ActiveDisaster] = None
    scenario_title: Optional[str] = None
    sla_latency_ms: Optional[int] = None
    sla_budget_usd: Optional[float] = None
    mitigation_history: List[str] = []

class Message(BaseModel):
    role: str
    content: str

class SocraticRequest(BaseModel):
    simulation_state: SimulationResult
    messages: List[Message]

class TutorRequest(BaseModel):
    current_chapter: str
    messages: List[Message]
