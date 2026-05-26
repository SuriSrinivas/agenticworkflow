export const nodeCatalog = [
  {
    group: 'Triggers',
    nodes: [
      { type: 'manualTrigger', label: 'Manual Trigger', description: 'Start a workflow on demand.' },
      { type: 'scheduleTrigger', label: 'Schedule Trigger', description: 'Run at a configured interval.' }
    ]
  },
  {
    group: 'Actions',
    nodes: [
      { type: 'gmailSend', label: 'Gmail Send', description: 'Send an email through Gmail.' },
      { type: 'slackPost', label: 'Slack Post', description: 'Post a message to Slack.' },
      { type: 'discordPost', label: 'Discord Post', description: 'Post a bot message to Discord.' },
      { type: 'sheetAppend', label: 'Sheet Append', description: 'Append a row to Google Sheets.' }
    ]
  },
  {
    group: 'AI',
    nodes: [
      { type: 'aiSummarize', label: 'AI Summarize', description: 'Summarize or transform text.' },
      { type: 'aiClassify', label: 'AI Classify', description: 'Classify input into categories.' }
    ]
  },
  {
    group: 'Logic',
    nodes: [
      { type: 'condition', label: 'Condition', description: 'Branch based on a rule.' },
      { type: 'delay', label: 'Delay', description: 'Pause before continuing.' }
    ]
  }
];

export function getCatalogNode(type) {
  return nodeCatalog.flatMap((group) => group.nodes).find((node) => node.type === type);
}
