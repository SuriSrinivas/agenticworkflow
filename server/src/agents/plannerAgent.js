async function plan(workflow) {
  const nodeIds = workflow.nodes.map((node) => node.id);
  return {
    nodeOrder: nodeIds,
    confidence: nodeIds.length > 1 ? 0.86 : 0.72,
    rationale: 'Planned execution using graph order from the workflow snapshot.'
  };
}

module.exports = { plan };
