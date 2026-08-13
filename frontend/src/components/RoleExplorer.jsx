import { useEffect, useState } from 'react';
import { api } from '../api/client';
import SkillChipPicker from './SkillChipPicker';
import { LoadingState, EmptyState, ErrorState } from './StateBlocks';

function gapClass(count) {
  if (count === 0) return 'g0';
  if (count <= 1) return 'g1';
  return 'g2';
}

export default function RoleExplorer() {
  const [skills, setSkills] = useState([]);
  const [currentSkills, setCurrentSkills] = useState([]);
  const [maxGaps, setMaxGaps] = useState(2);
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [loadError, setLoadError] = useState('');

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

  async function handleExplore() {
    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await api.roleExplorer(currentSkills, Number(maxGaps));
      setResult(data);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  }

  const canExplore = currentSkills.length > 0 && status !== 'loading';

  if (loadError) {
    return <ErrorState message={loadError} onRetry={loadSkills} />;
  }

  return (
    <div>
      <div className="field" style={{ marginBottom: 16 }}>
        <label>Your current skills</label>
        <SkillChipPicker skills={skills} selected={currentSkills} onChange={setCurrentSkills} />
      </div>

      <div className="field-row">
        <div className="field" style={{ flex: '0 0 200px' }}>
          <label htmlFor="max-gaps">Max skill gaps</label>
          <select id="max-gaps" value={maxGaps} onChange={(e) => setMaxGaps(e.target.value)}>
            <option value={0}>0 — roles you're ready for now</option>
            <option value={1}>1 skill away</option>
            <option value={2}>2 skills away</option>
            <option value={3}>3 skills away</option>
          </select>
        </div>
      </div>

      <button type="button" className="btn-primary" disabled={!canExplore} onClick={handleExplore}>
        {status === 'loading' ? 'Searching roles...' : 'Explore reachable roles'}
      </button>

      <div style={{ marginTop: 28 }}>
        {status === 'loading' && <LoadingState rows={5} />}

        {status === 'error' && <ErrorState message={errorMsg} onRetry={handleExplore} />}

        {status === 'done' && result.roles.length === 0 && (
          <EmptyState
            title="No roles in range"
            body="No role in the graph is reachable within that many skill gaps from what you selected. Try raising the max gap count or adding more skills."
          />
        )}

        {status === 'done' && result.roles.length > 0 && (
          <div className="panel" style={{ padding: '4px 20px' }}>
            {result.roles.map((r) => (
              <div className="role-row" key={r.title}>
                <div>
                  <div className="role-title">{r.title}</div>
                  <div className="role-meta">{r.level} &middot; {r.category}</div>
                  {r.missingSkills.length > 0 && (
                    <div className="missing-inline">Missing: {r.missingSkills.join(', ')}</div>
                  )}
                </div>
                <span className={`gap-badge ${gapClass(r.gapCount)}`}>
                  {r.gapCount === 0 ? 'ready now' : `${r.gapCount} gap${r.gapCount === 1 ? '' : 's'}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
