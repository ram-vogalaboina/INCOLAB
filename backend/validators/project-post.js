const invalid = message => Object.assign(new Error(message), { status: 400 });

function text(value, field, max, required = false) {
  if (value == null && required) throw invalid(`${field} is required.`);
  if (typeof value !== 'string') throw invalid(`${field} must be text.`);
  const normalized = value.trim();
  if (required && !normalized) throw invalid(`${field} is required.`);
  if (normalized.length > max) throw invalid(`${field} must be at most ${max} characters.`);
  return normalized;
}

function list(value, field, maxItems, required = false) {
  if (typeof value !== 'string' && !Array.isArray(value)) throw invalid(`${field} must be a list.`);
  const values = Array.isArray(value) ? value : value.split(/[,;|\n]/);
  if (values.length > maxItems) throw invalid(`${field} can contain at most ${maxItems} items.`);
  const result = [];
  const seen = new Set();
  values.forEach(item => {
    const normalized = text(item, field, 60);
    const key = normalized.toLowerCase();
    if (normalized && !seen.has(key)) {
      seen.add(key);
      result.push(normalized);
    }
  });
  if (required && !result.length) throw invalid(`${field} must include at least one item.`);
  return result;
}

export function projectPostInput(body) {
  return {
    projectId: text(body.projectId, 'Project', 80, true),
    achievement: text(body.achievement, 'Achievement', 140, true),
    content: text(body.content, 'Update', 2000, true),
    rolesNeeded: list(body.rolesNeeded || '', 'Roles needed', 6),
    requiredSkills: list(body.requiredSkills, 'Required skills', 12, true)
  };
}
