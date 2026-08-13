import { useEffect, useMemo, useRef, useState } from 'react';
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from 'd3-force';
import { api } from '../api/client';
import { LoadingState, EmptyState, ErrorState } from './StateBlocks';

const WIDTH = 680;
const HEIGHT = 420;

const NODE_COLORS = {
  center: '#1b2430',
  prerequisite: '#b45309', 
  unlocks: '#0f766e',     
  related: '#8a94a3',    
  role: '#6d4aff'          
};

function layoutGraph(nodes, links) {
  const simulation = forceSimulation(nodes)
    .force('link', forceLink(links).id((d) => d.id).distance(90).strength(0.6))
    .force('charge', forceManyBody().strength(-220))
    .force('center', forceCenter(WIDTH / 2, HEIGHT / 2))
    .force('collide', forceCollide(38))
    .stop();

  for (let i = 0; i < 300; i++) simulation.tick();
  return nodes;
}

export default function SkillGraphView() {
  const [skills, setSkills] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [loadError, setLoadError] = useState('');
  const [hoveredNode, setHoveredNode] = useState(null);

  useEffect(() => {
    loadSkills();
  }, []);

  async function loadSkills() {
    setLoadError('');
    try {
      const res = await api.listSkills();
      setSkills(res.skills);
    } catch (err) {
      setLoadError(err.message);
    }
  }

  async function selectSkill(name) {
    setSelectedSkill(name);
    setQuery(name);
    setStatus('loading');
    setErrorMsg('');
    try {
      const neighborhood = await api.skillNeighborhood(name);
      setData(neighborhood);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  }

  const filteredSuggestions = useMemo(() => {
    if (!query || query === selectedSkill) return [];
    return skills
      .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 8);
  }, [query, skills, selectedSkill]);

  const graph = useMemo(() => {
    if (!data) return null;

    const nodes = [{ id: data.skill, type: 'center', label: data.skill }];
    const links = [];

    data.prerequisiteSkills.forEach((s) => {
      nodes.push({ id: `pre:${s}`, type: 'prerequisite', label: s });
      links.push({ source: `pre:${s}`, target: data.skill });
    });
    data.unlocksSkills.forEach((s) => {
      nodes.push({ id: `unlock:${s}`, type: 'unlocks', label: s });
      links.push({ source: data.skill, target: `unlock:${s}` });
    });
    data.relatedSkills.forEach((s) => {
      nodes.push({ id: `rel:${s}`, type: 'related', label: s });
      links.push({ source: data.skill, target: `rel:${s}` });
    });
    data.requiredByRoles.forEach((r) => {
      nodes.push({ id: `role:${r}`, type: 'role', label: r });
      links.push({ source: data.skill, target: `role:${r}` });
    });

    return { nodes: layoutGraph(nodes, links), links };
  }, [data]);

  if (loadError) {
    return <ErrorState message={loadError} onRetry={loadSkills} />;
  }

  return (
    <div>
      <div className="field" style={{ marginBottom: 20, position: 'relative', maxWidth: 360 }}>
        <label htmlFor="skill-search">Explore a skill</label>
        <input
          id="skill-search"
          type="text"
          placeholder="Start typing a skill name..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedSkill(null);
          }}
        />
        {filteredSuggestions.length > 0 && (
          <div
            className="panel"
            style={{
              position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 5,
              marginTop: 4, padding: 6, maxHeight: 220, overflowY: 'auto'
            }}
          >
            {filteredSuggestions.map((s) => (
              <div
                key={s.name}
                onClick={() => selectSkill(s.name)}
                style={{ padding: '8px 10px', cursor: 'pointer', borderRadius: 6, fontSize: '0.88rem' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--paper)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {s.name} <span style={{ color: 'var(--ink-soft)', fontSize: '0.75rem' }}>{s.category}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {status === 'idle' && (
        <EmptyState title="Nothing selected yet" body="Search for a skill above to see how it connects to other skills, roles, and learning resources." />
      )}

      {status === 'loading' && <LoadingState rows={3} />}

      {status === 'error' && <ErrorState message={errorMsg} onRetry={() => selectSkill(selectedSkill)} />}

      {status === 'done' && graph && (
        <div className="graph-canvas-wrap">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT} role="img" aria-label={`Graph of skills and roles connected to ${data.skill}`}>
            {graph.links.map((l, i) => {
              const source = graph.nodes.find((n) => n.id === (l.source.id || l.source));
              const target = graph.nodes.find((n) => n.id === (l.target.id || l.target));
              if (!source || !target) return null;
              return (
                <line
                  key={i}
                  x1={source.x} y1={source.y} x2={target.x} y2={target.y}
                  stroke="#dde1e7" strokeWidth={1.5}
                />
              );
            })}
            {graph.nodes.map((n) => (
              <g
                key={n.id}
                transform={`translate(${n.x},${n.y})`}
                onMouseEnter={() => setHoveredNode(n.id)}
                onMouseLeave={() => setHoveredNode(null)}
                style={{ cursor: n.type !== 'center' && n.type !== 'role' ? 'pointer' : 'default' }}
                onClick={() => {
                  if (n.type === 'prerequisite' || n.type === 'unlocks' || n.type === 'related') {
                    selectSkill(n.label);
                  }
                }}
              >
                <circle
                  r={n.type === 'center' ? 22 : 15}
                  fill={NODE_COLORS[n.type]}
                  stroke="#fff"
                  strokeWidth={2}
                  opacity={hoveredNode && hoveredNode !== n.id ? 0.45 : 1}
                />
                <text
                  y={n.type === 'center' ? 36 : 28}
                  textAnchor="middle"
                  fontSize={n.type === 'center' ? 12.5 : 11}
                  fontFamily="var(--font-body)"
                  fill="var(--ink)"
                  fontWeight={n.type === 'center' ? 600 : 400}
                >
                  {n.label.length > 20 ? `${n.label.slice(0, 18)}...` : n.label}
                </text>
              </g>
            ))}
          </svg>
          <div className="graph-legend">
            <span><span className="swatch" style={{ background: NODE_COLORS.center }} />This skill</span>
            <span><span className="swatch" style={{ background: NODE_COLORS.prerequisite }} />Learn before</span>
            <span><span className="swatch" style={{ background: NODE_COLORS.unlocks }} />Leads to next</span>
            <span><span className="swatch" style={{ background: NODE_COLORS.related }} />Related</span>
            <span><span className="swatch" style={{ background: NODE_COLORS.role }} />Needed by role</span>
          </div>
        </div>
      )}

      {status === 'done' && data && data.resources.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div className="field label" style={{ marginBottom: 8, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--ink-soft)' }}>
            Resources for {data.skill}
          </div>
          <div className="resource-list">
            {data.resources.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noreferrer">
                <span className="resource-type">{r.type}</span>
                {r.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
