const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch (networkErr) {
    throw new Error('Could not reach the SkillPath API. Is the backend running?');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }

  return data;
}

export const api = {
  health: () => request('/api/health'),
  listSkills: () => request('/api/skills'),
  listRoles: () => request('/api/roles'),
  skillNeighborhood: (name) => request(`/api/skills/${encodeURIComponent(name)}/neighborhood`),
  skillGap: (currentSkills, targetRole) =>
    request('/api/skill-gap', {
      method: 'POST',
      body: JSON.stringify({ currentSkills, targetRole })
    }),
  roleExplorer: (currentSkills, maxGaps) =>
    request('/api/role-explorer', {
      method: 'POST',
      body: JSON.stringify({ currentSkills, maxGaps })
    })
};
