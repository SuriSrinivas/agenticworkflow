const env = require('../config/env');

const catalog = {
  triggers: ['manualTrigger', 'scheduleTrigger'],
  actions: ['gmailSend', 'gmailRead', 'slackPost', 'discordPost', 'sheetAppend', 'sheetRead'],
  ai: ['aiSummarize', 'aiClassify', 'aiExtract'],
  logic: ['condition', 'delay']
};

function node(id, type, label, x, y, config = {}) {
  return {
    id,
    type: 'default',
    position: { x, y },
    data: {
      label,
      catalogType: type,
      description: config.description || '',
      config
    }
  };
}

function edge(source, target) {
  return {
    id: `${source}-${target}`,
    source,
    target,
    animated: true
  };
}

function deterministicWorkflow(prompt) {
  const text = prompt.toLowerCase();
  const nodes = [
    node('trigger-1', 'manualTrigger', 'Manual Trigger', 80, 140, {
      description: 'Run this automation on demand.'
    })
  ];

  if (text.includes('invoice')) {
    nodes.push(
      node('ai-1', 'aiExtract', 'Extract Invoice Details', 360, 80, {
        fields: ['vendor', 'amount', 'dueDate'],
        description: 'Extract structured invoice fields.'
      }),
      node('logic-1', 'condition', 'Route Invoice', 640, 120, {
        rule: 'amount > approvalThreshold',
        description: 'Route invoices based on amount.'
      })
    );
  } else if (text.includes('summarize') || text.includes('summary')) {
    nodes.push(
      node('ai-1', 'aiSummarize', 'Summarize Content', 360, 120, {
        description: 'Generate a concise summary.'
      })
    );
  }

  if (text.includes('email') || text.includes('gmail')) {
    nodes.push(
      node('gmail-1', 'gmailSend', 'Send Gmail', 920, 80, {
        to: '',
        subject: 'Agentflow notification',
        bodyTemplate: '{{output.summary}}',
        description: 'Send an email through Gmail.'
      })
    );
  }

  if (text.includes('slack')) {
    nodes.push(
      node('slack-1', 'slackPost', 'Post to Slack', 920, 180, {
        channel: '',
        messageTemplate: '{{output.message}}',
        description: 'Post a message to Slack.'
      })
    );
  }

  if (text.includes('discord')) {
    nodes.push(
      node('discord-1', 'discordPost', 'Post to Discord', 920, 280, {
        channelId: '',
        messageTemplate: '{{output.message}}',
        description: 'Post a bot message to Discord.'
      })
    );
  }

  if (text.includes('sheet') || text.includes('spreadsheet') || text.includes('row')) {
    nodes.push(
      node('sheet-1', 'sheetAppend', 'Append Sheet Row', 920, 380, {
        spreadsheetId: '',
        range: 'Sheet1!A:D',
        values: ['{{output}}'],
        description: 'Append workflow output to Google Sheets.'
      })
    );
  }

  if (nodes.length === 1) {
    nodes.push(
      node('ai-1', 'aiClassify', 'Classify Request', 360, 120, {
        description: 'Classify the input and prepare action data.'
      }),
      node('slack-1', 'slackPost', 'Post Result', 640, 120, {
        channel: '',
        messageTemplate: '{{output.message}}',
        description: 'Notify an operations channel.'
      })
    );
  }

  const edges = nodes.slice(1).map((current, index) => edge(nodes[index].id, current.id));

  return {
    name: titleFromPrompt(prompt),
    description: prompt,
    status: 'draft',
    trigger: { type: 'manual' },
    tags: inferTags(text),
    nodes,
    edges
  };
}

function inferTags(text) {
  return ['gmail', 'slack', 'discord', 'sheets', 'invoice', 'ai'].filter((tag) => text.includes(tag));
}

function titleFromPrompt(prompt) {
  const cleaned = prompt.replace(/[^\w\s]/g, '').trim();
  const words = cleaned.split(/\s+/).slice(0, 6);
  return words.length ? words.map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ') : 'Generated Workflow';
}

function extractJson(text) {
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first === -1 || last === -1 || last <= first) {
    throw new Error('Model did not return JSON.');
  }
  return JSON.parse(text.slice(first, last + 1));
}

function validateWorkflow(workflow, prompt) {
  if (!workflow || !Array.isArray(workflow.nodes) || !Array.isArray(workflow.edges)) {
    return deterministicWorkflow(prompt);
  }

  return {
    name: workflow.name || titleFromPrompt(prompt),
    description: workflow.description || prompt,
    status: workflow.status || 'draft',
    trigger: workflow.trigger || { type: 'manual' },
    tags: Array.isArray(workflow.tags) ? workflow.tags : [],
    nodes: workflow.nodes,
    edges: workflow.edges
  };
}

function generationPrompt(prompt) {
  return [
    'Return only JSON for an Agentflow_AI workflow.',
    'Use this shape: {"name":"","description":"","status":"draft","trigger":{},"tags":[],"nodes":[],"edges":[]}.',
    `Available catalog: ${JSON.stringify(catalog)}.`,
    'React Flow nodes need id, type:"default", position:{x,y}, data:{label,catalogType,description,config}.',
    'Edges need id, source, target, animated:true.',
    `User prompt: ${prompt}`
  ].join('\n');
}

async function generateWithOpenRouter(prompt) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.openRouterApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: env.openRouterModel,
      messages: [{ role: 'user', content: generationPrompt(prompt) }],
      temperature: 0.2
    })
  });

  if (!response.ok) {
    throw new Error(`OpenRouter generation failed with ${response.status}`);
  }

  const data = await response.json();
  return extractJson(data.choices?.[0]?.message?.content || '');
}

async function generateWithGemini(prompt) {
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(env.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: env.geminiModel });
  const result = await model.generateContent(generationPrompt(prompt));
  return extractJson(result.response.text());
}

async function generateWorkflow(prompt) {
  if (env.openRouterApiKey) {
    try {
      return { provider: 'openrouter', workflow: validateWorkflow(await generateWithOpenRouter(prompt), prompt) };
    } catch (error) {
      console.warn(`[ai] OpenRouter fallback triggered: ${error.message}`);
    }
  }

  if (env.geminiApiKey) {
    try {
      return { provider: 'gemini', workflow: validateWorkflow(await generateWithGemini(prompt), prompt) };
    } catch (error) {
      console.warn(`[ai] Gemini fallback triggered: ${error.message}`);
    }
  }

  return { provider: 'deterministic', workflow: deterministicWorkflow(prompt) };
}

module.exports = { generateWorkflow, deterministicWorkflow };
