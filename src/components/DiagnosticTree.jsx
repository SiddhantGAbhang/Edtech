import React, { useEffect, useState } from 'react';
import ReactFlow, { MiniMap, Controls, Background, useNodesState, useEdgesState, Handle, Position } from 'reactflow';
import 'reactflow/dist/style.css';
import './DiagnosticTree.css';
import { AlertTriangle, CheckCircle, Brain, Target, Loader } from 'lucide-react';

const CustomNode = ({ data }) => {
  const isMastered = data.status === 'mastered';
  const isFailed = data.status === 'failed';
  const isRootCause = data.status === 'root_cause';

  let borderClass = 'border-glass';
  let NodeIcon = Target;

  if (isMastered) { borderClass = 'border-success'; NodeIcon = CheckCircle; }
  else if (isRootCause) { borderClass = 'border-error'; NodeIcon = AlertTriangle; }
  else if (isFailed) { borderClass = 'border-warning'; }

  return (
    <div className={`diagnostic-node ${borderClass}`}>
      <Handle type="target" position={Position.Top} className="handle" />
      <div className="diagnostic-node-content">
        <div className={`icon-container ${data.status}`}>
          <NodeIcon size={18} />
        </div>
        <div>
          <div className="node-title">{data.label}</div>
          <div className="node-status-text">
            {isMastered ? 'Mastered' : isRootCause ? 'Root Cause' : isFailed ? 'Struggling' : 'Not Started'}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="handle" />
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

const defaultNodes = [
  { id: '1', type: 'custom', position: { x: 250, y: 50 }, data: { label: 'Basic Math (Vectors)', status: 'pending' } },
  { id: '2', type: 'custom', position: { x: 250, y: 150 }, data: { label: 'Kinematics', status: 'pending' } },
  { id: '3', type: 'custom', position: { x: 250, y: 250 }, data: { label: 'Newton Laws of Motion', status: 'pending' } },
  { id: '4', type: 'custom', position: { x: 100, y: 350 }, data: { label: 'Work, Power, Energy', status: 'pending' } },
  { id: '5', type: 'custom', position: { x: 400, y: 350 }, data: { label: 'Center of Mass', status: 'pending' } },
  { id: '6', type: 'custom', position: { x: 250, y: 450 }, data: { label: 'Rotational Dynamics', status: 'pending' } },
  { id: '7', type: 'custom', position: { x: 100, y: 550 }, data: { label: 'Fluid Mechanics', status: 'pending' } },
  { id: '8', type: 'custom', position: { x: 400, y: 550 }, data: { label: 'Thermodynamics', status: 'pending' } },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: false },
  { id: 'e2-3', source: '2', target: '3', animated: false },
  { id: 'e3-4', source: '3', target: '4', animated: false },
  { id: 'e3-5', source: '3', target: '5', animated: false },
  { id: 'e4-6', source: '4', target: '6', animated: true, style: { stroke: 'rgba(255,255,255,0.4)', strokeWidth: 2 } },
  { id: 'e5-6', source: '5', target: '6', animated: true, style: { stroke: 'rgba(255,255,255,0.4)', strokeWidth: 2 } },
  { id: 'e6-7', source: '6', target: '7', animated: false },
  { id: 'e6-8', source: '6', target: '8', animated: false },
];

export default function DiagnosticTree({ user }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTree() {
      try {
        const res = await fetch(`/api/students/${user.id}/tree`);
        const { progress } = await res.json();

        // Update node statuses
        const updatedNodes = defaultNodes.map(n => ({
          ...n,
          data: { ...n.data, status: progress[n.data.label] || 'pending' }
        }));
        
        // Update edge colors dynamically based on parent node failure state
        const updatedEdges = initialEdges.map(e => {
          const sourceNode = updatedNodes.find(n => n.id === e.source);
          let newStyle = { ...e.style, stroke: 'rgba(255,255,255,0.2)' };
          if (sourceNode?.data.status === 'root_cause') {
            newStyle.stroke = '#ef4444'; 
          } else if (sourceNode?.data.status === 'failed') {
            newStyle.stroke = '#f59e0b';
          }
          return { ...e, style: newStyle };
        });

        setNodes(updatedNodes);
        setEdges(updatedEdges);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load tree", err);
        setLoading(false);
      }
    }
    loadTree();
  }, [user.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full w-full">
        <Loader className="animate-spin text-accent-primary" size={48} />
      </div>
    );
  }

  return (
    <div className="diagnostic-tree-container animate-fade-in">
      <div className="tree-header glass-panel">
        <div className="header-icon">
          <Brain size={24} className="text-accent-primary" />
        </div>
        <div>
          <h2>JEE Physics Knowledge Map</h2>
          <p>Student: {user.name}. Track your Board & JEE Prep dependencies.</p>
        </div>
      </div>
      <div className="flow-wrapper">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          className="dark-theme"
          minZoom={0.5}
          maxZoom={1.5}
        >
          <Background color="rgba(255,255,255,0.05)" gap={20} size={1} />
          <Controls className="glass-controls" showInteractive={false} />
          <MiniMap 
            nodeColor={(node) => {
              switch (node.data.status) {
                case 'mastered': return '#10b981';
                case 'failed': return '#f59e0b';
                case 'root_cause': return '#ef4444';
                default: return '#1e1e2d';
              }
            }}
            maskColor="rgba(10, 10, 15, 0.7)"
            style={{ backgroundColor: '#12121a', border: '1px solid rgba(255,255,255,0.08)' }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
