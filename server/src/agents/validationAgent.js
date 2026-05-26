async function validateNode(_node, output) {
  if (!output) {
    return { valid: false, missingFields: ['output'] };
  }

  return { valid: true, missingFields: [] };
}

module.exports = { validateNode };
