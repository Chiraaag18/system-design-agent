"use client";
import React, { useCallback, useState, useRef, useEffect } from 'react';
import ReactFlow, { Background, Controls, applyNodeChanges, applyEdgeChanges, addEdge, Node, Edge, ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';

import TrafficNode from '@/components/nodes/TrafficNode';
import ServerNode from '@/components/nodes/ServerNode';
import DatabaseNode from '@/components/nodes/DatabaseNode';
import CacheNode from '@/components/nodes/CacheNode';
import ApiGatewayNode from '@/components/nodes/ApiGatewayNode';
import BrokerNode from '@/components/nodes/BrokerNode';
import WorkerNode from '@/components/nodes/WorkerNode';
import BlobStorageNode from '@/components/nodes/BlobStorageNode';
import CdnNode from '@/components/nodes/CdnNode';

import ChatOverlay from '@/components/ChatOverlay';
import Sidebar from '@/components/Sidebar';
import ScenarioModal from '@/components/ScenarioModal';
import MetricsPanel from '@/components/MetricsPanel';
import ChaosLog from '@/components/ChaosLog';

const nodeTypes = {
  traffic: TrafficNode,
  server: ServerNode,
  database: DatabaseNode,
  cache: CacheNode,
  apiGateway: ApiGatewayNode,
  broker: BrokerNode,
  worker: WorkerNode,
  blob: BlobStorageNode,
  cdn: CdnNode,
};

let id = 3;
const getId = () => `node_${id++}`;

export default function CanvasPage() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  
  const [activeScenario, setActiveScenario] = useState<any>(null);
  const [activeDisaster, setActiveDisaster] = useState<any>(null);
  const [mitigations, setMitigations] = useState<string[]>([]);
  const [currentCost, setCurrentCost] = useState(0);
  const [currentLatency, setCurrentLatency] = useState(0);

  const [isRunning, setIsRunning] = useState(false);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);

  const [nodes, setNodes] = useState<Node[]>([
    { id: '1', type: 'traffic', position: { x: 50, y: 200 }, data: { label: '10000 RPS' } },
    { id: '2', type: 'server', position: { x: 400, y: 200 }, data: { label: 'Capacity: 100 RPS', status: 'normal' } }
  ]);
  const [edges, setEdges] = useState<Edge[]>([
    { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#238636', strokeWidth: 2 } }
  ]);
  
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const scenarioRef = useRef(activeScenario);
  const disasterRef = useRef(activeDisaster);
  const mitigationsRef = useRef(mitigations);

  useEffect(() => { nodesRef.current = nodes; }, [nodes]);
  useEffect(() => { edgesRef.current = edges; }, [edges]);
  useEffect(() => { scenarioRef.current = activeScenario; }, [activeScenario]);
  useEffect(() => { disasterRef.current = activeDisaster; }, [activeDisaster]);
  useEffect(() => { mitigationsRef.current = mitigations; }, [mitigations]);

  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [simState, setSimState] = useState({ 
    current_traffic: 500, 
    bottleneck_node: null, 
    failure_reason: null,
    calculated_cost: 0,
    calculated_latency: 0,
    scenario_title: '',
    sla_latency_ms: 0,
    sla_budget_usd: 0,
    mitigation_history: []
  });

  const onNodesChange = useCallback((changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes: any) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onConnect = useCallback((params: any) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#238636', strokeWidth: 2 } }, eds)), []);

  const onNodesDelete = useCallback((deleted: Node[]) => {
    addLog(`USER: Hardware severed from grid.`);
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('application/label');
      if (typeof type === 'undefined' || !type) return;
      if (!reactFlowInstance) return;

      const position = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const newNode = {
        id: getId(),
        type,
        position,
        data: { label, status: 'normal' },
      };
      setNodes((nds) => nds.concat(newNode));
      addLog(`USER: Deployed new ${type} to the grid.`);
    },
    [reactFlowInstance]
  );

  const formatTime = () => {
    const d = new Date();
    return `[${d.toISOString().split('T')[1].slice(0,8)}]`;
  };

  const addLog = (msg: string) => {
    setSystemLogs(prev => [...prev, `${formatTime()} ${msg}`]);
  };

  const executeSimulationTick = async () => {
    if (!scenarioRef.current) return;
    
    try {
      const response = await fetch('http://localhost:8000/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            nodes: nodesRef.current, 
            edges: edgesRef.current, 
            scenario: scenarioRef.current,
            active_disaster: disasterRef.current 
        })
      });
      const result = await response.json();
      
      setCurrentCost(result.calculated_cost || 0);
      setCurrentLatency(result.calculated_latency || 0);

      if (!disasterRef.current && result.active_disaster) {
        if (result.active_disaster.type === 'VIRAL_SPIKE') addLog(`FATAL: VIRAL SPIKE DETECTED. TRAFFIC MULTIPLIED BY 10X.`);
        if (result.active_disaster.type === 'DATACENTER_FIRE') addLog(`FATAL: DATACENTER FIRE. NODE ${result.active_disaster.target_node} HAS BEEN SEVERED.`);
        if (result.active_disaster.type === 'NETWORK_PARTITION') addLog(`FATAL: NETWORK PARTITION. +800MS LATENCY INDUCED.`);
        setActiveDisaster(result.active_disaster);
      }
      
      let nextMitigations = mitigationsRef.current;

      if (result.status === 'failed') {
        // Safe mapping that preserves position and selected state, only updates data.status
        setNodes(nds => nds.map(node => ({
          ...node, 
          data: { 
            ...node.data, 
            status: (result.active_disaster?.target_node === node.id && result.active_disaster?.type === 'DATACENTER_FIRE') 
              ? 'destroyed' 
              : (node.id === result.bottleneck_node ? 'failed' : 'normal') 
          }
        })));
        setEdges(eds => eds.map(edge => ({
          ...edge, 
          style: { stroke: edge.target === result.bottleneck_node ? '#da3633' : '#238636', strokeWidth: edge.target === result.bottleneck_node ? 3 : 2 }
        })));
        
        addLog(`CRITICAL FAILURE: ${result.failure_reason}`);
      } else {
        if (disasterRef.current) {
            addLog(`SUCCESS: ${disasterRef.current.type} mitigated. Architecture is resilient.`);
            nextMitigations = [...mitigationsRef.current, disasterRef.current.type];
            setMitigations(nextMitigations);
            setActiveDisaster(null);
        }
        
        setNodes(nds => nds.map(node => ({ ...node, data: { ...node.data, status: 'normal' } })));
        setEdges(eds => eds.map(edge => ({ ...edge, style: { stroke: '#238636', strokeWidth: 2 } })));
        addLog(`ENGINE: Architecture stabilized. Processing ${result.current_traffic} RPS.`);
      }
      
      setSimState({ 
        current_traffic: result.current_traffic, 
        bottleneck_node: result.status === 'failed' ? result.bottleneck_node : "Success", 
        failure_reason: result.status === 'failed' ? result.failure_reason : "Architecture Validated against SLAs.",
        calculated_cost: result.calculated_cost,
        calculated_latency: result.calculated_latency,
        scenario_title: scenarioRef.current.title,
        sla_latency_ms: scenarioRef.current.sla_latency_ms,
        sla_budget_usd: scenarioRef.current.sla_budget_usd,
        mitigation_history: nextMitigations
      } as any);
      
    } catch (err) {
      addLog(`ERROR: Physics Engine disconnected.`);
    }
  };

  useEffect(() => {
    let interval: any;
    let chaosInterval: any;

    if (isRunning) {
      addLog(`ENGINE: Simulation initialized. Evaluating graph physics...`);
      executeSimulationTick();
      interval = setInterval(executeSimulationTick, 2000);

      chaosInterval = setInterval(async () => {
        if (!scenarioRef.current || disasterRef.current) return; 
        
        try {
          addLog(`GAMEMASTER: Analyzing architecture for vulnerabilities...`);
          const response = await fetch('http://localhost:8000/api/chaos-eval', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                nodes: nodesRef.current, 
                edges: edgesRef.current, 
                scenario: scenarioRef.current
            })
          });
          const disaster = await response.json();
          if (disaster && disaster.type) {
              addLog(`GAMEMASTER: Vulnerability found. Launching ${disaster.type} attack.`);
              setActiveDisaster(disaster); 
          }
        } catch (err) {
            console.error("Gamemaster LLM disconnected", err);
        }
      }, 15000);

    } else {
      if (systemLogs.length > 0) {
        addLog(`ENGINE: Simulation halted by user.`);
      }
    }
    return () => {
        clearInterval(interval);
        clearInterval(chaosInterval);
    };
  }, [isRunning]);

  const toggleSimulation = () => setIsRunning(!isRunning);

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] relative">
      {!activeScenario && <ScenarioModal onSelect={setActiveScenario} />}
      
      <Sidebar />
      <div className="flex-1 h-full" ref={reactFlowWrapper}>
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onNodesDelete={onNodesDelete}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background color="#30363d" gap={16} />
            <Controls />
          </ReactFlow>
        </ReactFlowProvider>
      </div>

      <MetricsPanel 
        scenario={activeScenario} 
        isRunning={isRunning}
        toggleSimulation={toggleSimulation} 
        currentCost={currentCost} 
        currentLatency={currentLatency} 
      />

      <ChaosLog logs={systemLogs} />
      <ChatOverlay simulationState={simState} />
    </div>
  );
}
