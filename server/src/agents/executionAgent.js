async function executeNode(node, context) {
  const catalogType = node.data?.catalogType || node.type;

  if (['gmailSend', 'slackPost', 'discordPost', 'sheetAppend'].includes(catalogType)) {
    return {
      provider: catalogType,
      simulated: true,
      message: `${node.data?.label || catalogType} completed in simulation mode.`,
      input: context.output || context.input || {}
    };
  }

  if (catalogType?.startsWith('ai')) {
    return {
      provider: 'ai',
      simulated: true,
      message: `${node.data?.label || catalogType} produced structured output.`,
      summary: node.data?.description || 'AI node completed.'
    };
  }

  return {
    provider: 'internal',
    simulated: true,
    message: `${node.data?.label || node.id} completed.`
  };
}

module.exports = { executeNode };
