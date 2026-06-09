from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import math
import random
from .models import GraphPayload, SimulationResult, ActiveDisaster

COSTS = {
    "apiGateway": 100, 
    "server": 500, 
    "worker": 300, 
    "database": 1000, 
    "cache": 200, 
    "blob": 150, 
    "cdn": 50, 
    "broker": 400, 
    "traffic": 0
}

LATENCIES = {
    "apiGateway": 10, 
    "server": 20, 
    "worker": 30, 
    "database": 100, 
    "cache": 5, 
    "blob": 80, 
    "cdn": 2, 
    "broker": 15, 
    "traffic": 0
}

THROUGHPUTS = {
    "apiGateway": 50000, 
    "server": 100, 
    "worker": 100, 
    "database": 500, 
    "cache": 10000, 
    "blob": 5000, 
    "cdn": 100000, 
    "broker": 100000,
    "traffic": float('inf')
}

def evaluate_graph(payload: GraphPayload) -> SimulationResult:
    # RNG Logic Removed. Engine now strictly evaluates Gamemaster's ActiveDisaster.
    active_disaster = payload.active_disaster

    # 1. The CFO Appraiser
    total_cost = 0.0
    for node in payload.nodes:
        total_cost += COSTS.get(node.type, 0)
        
    if payload.scenario and total_cost > payload.scenario.sla_budget_usd:
        return SimulationResult(
            status="failed",
            bottleneck_node=payload.nodes[0].id if payload.nodes else None,
            failure_reason=f"BUDGET EXCEEDED. Total spend ${total_cost} exceeds CFO limit of ${payload.scenario.sla_budget_usd}.",
            calculated_cost=total_cost,
            calculated_latency=0.0,
            active_disaster=active_disaster
        )

    adjacency = {}
    node_map = {n.id: n for n in payload.nodes}
    
    for edge in payload.edges:
        if edge.source not in adjacency:
            adjacency[edge.source] = []
        adjacency[edge.source].append(edge.target)

    traffic_node = next((n for n in payload.nodes if n.type == 'traffic'), None)
    if not traffic_node:
        return SimulationResult(status="ok", current_traffic=0, calculated_cost=total_cost, calculated_latency=0.0, active_disaster=active_disaster)

    # Initial traffic amount
    if payload.scenario:
        total_traffic = payload.scenario.target_rps
    else:
        try:
            total_traffic = int(str(traffic_node.data.get('label', '500 RPS')).split(' ')[0])
        except:
            total_traffic = 500

    # Chaos Mutator: Viral Spike
    if active_disaster and active_disaster.type == "VIRAL_SPIKE":
        total_traffic = total_traffic * 10

    queue = [(traffic_node.id, total_traffic, 0)]
    visited = set()
    max_latency_recorded = 0.0

    while queue:
        curr_id, current_traffic, cumulative_latency = queue.pop(0)
        curr_node = node_map.get(curr_id)
        
        if not curr_node:
            continue
            
        # Chaos Mutator: Datacenter Fire
        node_capacity = THROUGHPUTS.get(curr_node.type, 0)
        if active_disaster and active_disaster.type == "DATACENTER_FIRE" and active_disaster.target_node == curr_id:
            node_capacity = 0

        # Add latency
        node_latency = LATENCIES.get(curr_node.type, 0)
        
        # Chaos Mutator: Network Partition
        if active_disaster and active_disaster.type == "NETWORK_PARTITION":
            node_latency += 800

        current_cumulative_latency = cumulative_latency + node_latency
        if current_cumulative_latency > max_latency_recorded:
            max_latency_recorded = current_cumulative_latency

        if payload.scenario and current_cumulative_latency > payload.scenario.sla_latency_ms:
             return SimulationResult(
                status="failed",
                bottleneck_node=curr_id,
                failure_reason=f"SLA LATENCY VIOLATION. Accumulated latency {current_cumulative_latency}ms exceeds max {payload.scenario.sla_latency_ms}ms.",
                current_traffic=current_traffic,
                calculated_cost=total_cost,
                calculated_latency=max_latency_recorded,
                active_disaster=active_disaster
            )
            
        if curr_node.type in THROUGHPUTS:
            if current_traffic > node_capacity:
                return SimulationResult(
                    status="failed",
                    bottleneck_node=curr_id,
                    failure_reason=f"THROUGHPUT EXCEEDED. Incoming {current_traffic} RPS melted {curr_node.type} (Max {node_capacity} RPS).",
                    current_traffic=current_traffic,
                    calculated_cost=total_cost,
                    calculated_latency=max_latency_recorded,
                    active_disaster=active_disaster
                )

        neighbors = adjacency.get(curr_id, [])
        if len(neighbors) > 0:
            split_traffic = math.ceil(current_traffic / len(neighbors))
            for neighbor_id in neighbors:
                if (curr_id, neighbor_id) not in visited:
                    visited.add((curr_id, neighbor_id))
                    next_cumulative_latency = 0 if curr_node.type == 'broker' else current_cumulative_latency
                    queue.append((neighbor_id, split_traffic, next_cumulative_latency))

    return SimulationResult(
        status="ok", 
        current_traffic=total_traffic, 
        calculated_cost=total_cost, 
        calculated_latency=max_latency_recorded,
        active_disaster=active_disaster
    )
