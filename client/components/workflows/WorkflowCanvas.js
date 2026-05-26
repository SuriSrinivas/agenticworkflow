import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import NodePalette from './NodePalette';
import NodeConfigPanel from './NodeConfigPanel';
import WorkflowToolbar from './WorkflowToolbar';

const initialNodes = [
  {
    id: 'manual-trigger',
    type: 'default',
    position: { x: 100, y: 120 },
    data: { label: 'Manual Trigger', description: 'Start this workflow on demand.', catalogType: 'manualTrigger' }
  }
];

export default function WorkflowCanvas({ workflow, onSave, onRun, saving, running }) {
  const [name, setName] = useState(workflow?.name || 'Untitled Workflow');
  const [nodes, setNodes] = useState(workflow?.nodes?.length ? workflow.nodes : initialNodes);
  const [edges, setEdges] = useState(workflow?.edges || []);
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  useEffect(() => {
    setName(workflow?.name || 'Untitled Workflow');
    setNodes(workflow?.nodes?.length ? workflow.nodes : initialNodes);
    setEdges(workflow?.edges || []);
    setSelectedNodeId(null);
  }, [workflow]);

  const selectedNode = useMemo(() => nodes.find((node) => node.id === selectedNodeId), [nodes, selectedNodeId]);

  const onNodesChange = useCallback((changes) => setNodes((current) => applyNodeChanges(changes, current)), []);
  const onEdgesChange = useCallback((changes) => setEdges((current) => applyEdgeChanges(changes, current)), []);
  const onConnect = useCallback((connection) => setEdges((current) => addEdge({ ...connection, animated: true }, current)), []);

  const addNode = (catalogNode) => {
    const id = `${catalogNode.type}-${Date.now()}`;
    setNodes((current) => [
      ...current,
      {
        id,
        type: 'default',
        position: { x: 180 + current.length * 40, y: 160 + current.length * 30 },
        data: {
          label: catalogNode.label,
          description: catalogNode.description,
          catalogType: catalogNode.type
        }
      }
    ]);
    setSelectedNodeId(id);
  };

  const updateSelectedNode = (updatedNode) => {
    setNodes((current) => current.map((node) => (node.id === updatedNode.id ? updatedNode : node)));
  };

  const save = () => {
    onSave({
      name,
      nodes,
      edges,
      status: workflow?.status || 'draft',
      trigger: workflow?.trigger || {},
      tags: workflow?.tags || []
    });
  };

  return (
    <div className="overflow-hidden rounded-md border border-line bg-ink">
      <WorkflowToolbar name={name} onNameChange={setName} onSave={save} onRun={onRun} saving={saving} running={running} />
      <div className="flex min-h-[620px] flex-col md:flex-row">
        <NodePalette onAddNode={addNode} />
        <div className="h-[520px] flex-1 md:h-auto">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
            fitView
          >
            <MiniMap />
            <Controls />
            <Background />
          </ReactFlow>
        </div>
        <NodeConfigPanel node={selectedNode} onChange={updateSelectedNode} />
      </div>
    </div>
  );
}
