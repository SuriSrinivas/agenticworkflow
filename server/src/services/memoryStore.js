const users = new Map();
const workflows = new Map();
const executions = new Map();
const executionLogs = new Map();
const integrations = new Map();
const notifications = new Map();

function publicUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

module.exports = { users, workflows, executions, executionLogs, integrations, notifications, publicUser };
