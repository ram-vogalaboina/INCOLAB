function invalid(message) {
  return Object.assign(new Error(message), { status: 400 });
}

function text(value, label, max) {
  if (typeof value !== 'string') throw invalid(`${label} must be text.`);
  const result = value.trim();
  if (result.length > max) throw invalid(`${label} must be at most ${max} characters.`);
  return result;
}

function secureUrl(value, label, allowedHost) {
  const result = text(value, label, 300);
  if (!result) return '';
  let parsed;
  try {
    parsed = new URL(result);
  } catch {
    throw invalid(`${label} must be a valid HTTPS URL.`);
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password ||
    (allowedHost && parsed.hostname.toLowerCase() !== allowedHost)) {
    throw invalid(`${label} must be a valid HTTPS URL${allowedHost ? ` on ${allowedHost}` : ''}.`);
  }
  return parsed.toString();
}

export function developerProfileInput(body) {
  const result = {};

  if (body.role !== undefined) result.role = text(body.role, 'Role', 80) || 'Software developer';
  if (body.bio !== undefined) result.bio = text(body.bio, 'Bio', 500);
  if (body.githubUrl !== undefined) result.githubUrl = secureUrl(body.githubUrl, 'GitHub profile', 'github.com');
  if (body.portfolioUrl !== undefined) result.portfolioUrl = secureUrl(body.portfolioUrl, 'Portfolio', '');
  if (body.availability !== undefined) {
    if (!['available', 'limited', 'unavailable'].includes(body.availability)) {
      throw invalid('Choose a valid availability.');
    }
    result.availability = body.availability;
  }
  if (body.skills !== undefined) {
    if (!Array.isArray(body.skills) || body.skills.length > 20) {
      throw invalid('Skills must be a list of up to 20 items.');
    }
    const skills = body.skills.map(skill => text(skill, 'Skill', 32)).filter(Boolean);
    const uniqueSkills = new Map();
    skills.forEach(skill => {
      if (!uniqueSkills.has(skill.toLowerCase())) uniqueSkills.set(skill.toLowerCase(), skill);
    });
    result.skills = [...uniqueSkills.values()];
  }

  return result;
}
