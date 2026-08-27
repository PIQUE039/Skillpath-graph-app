import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { api } from './api/client';
import SkillGapSearch from './components/SkillGapSearch';
import RoleExplorer from './components/RoleExplorer';
import SkillGraphView from './components/SkillGraphView';

const TABS = [
  { id: 'gap', label: 'Skill Gap Search' },
  { id: 'explore', label: 'Role Explorer' },
  { id: 'graph', label: 'Skill Graph' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('gap');
  const [health, setHealth] = useState(null);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  async function checkHealth() {
    try {
      await api.health();
      setHealth(true);
    } catch {
      setHealth(false);
    }
  }

  return (
    <>
      <div className="app-shell">
        <div className="app-header">
          <h1 className="app-title">
            <svg className="route-mark" width="30" height="30" viewBox="0 0 30 30" fill="none">
              <circle cx="6" cy="24" r="3.5" fill="var(--waypoint)" />
              <circle cx="24" cy="6" r="3.5" fill="var(--route)" />
              <path d="M8 22 Q14 22 15 15 Q16 8 22 8" stroke="var(--line)" strokeWidth="2" strokeDasharray="1 4.5" strokeLinecap="round" fill="none" />
            </svg>
            Skill<span className="accent">Path</span>
          </h1>
          <span className={`health-pill ${health === null ? '' : health ? 'ok' : 'down'}`}>
            <span className="dot" />
            {health === null ? 'checking database...' : health ? 'database connected' : 'database unreachable'}
          </span>
        </div>
        <p className="app-subtitle">
          Find the shortest path of skills between where you are and the role you want, and see which roles are already within reach.
        </p>

        {health === false && (
          <div className="panel" style={{ marginBottom: 24, borderColor: 'var(--danger)' }}>
            <div className="state-block error" style={{ padding: '8px 4px', textAlign: 'left' }}>
              <div className="state-title">Database unreachable</div>
              <div>
                The API cannot reach CognoDB right now. Check that the backend is running and that
                backend/.env has the correct connection details, then this banner will clear automatically.
              </div>
            </div>
          </div>
        )}

        <div className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={activeTab === t.id}
              className={`tab${activeTab === t.id ? ' active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="panel tab-panel-enter" key={activeTab}>
          {activeTab === 'gap' && <SkillGapSearch />}
          {activeTab === 'explore' && <RoleExplorer />}
          {activeTab === 'graph' && <SkillGraphView />}
        </div>
      </div>
      <Analytics />
    </>
  );
}
