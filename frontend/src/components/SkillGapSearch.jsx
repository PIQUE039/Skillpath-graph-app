import { useEffect, useState } from 'react';
import { api } from '../api/client';
import SkillChipPicker from './SkillChipPicker';
import { LoadingState, EmptyState, ErrorState } from './StateBlocks';

export default function SkillGapSearch() {
  const [skills, setSkills] = useState([]);
  const [roles, setRoles] = useState([]);
  const [currentSkills, setCurrentSkills] = useState([]);
  const [targetRole, setTargetRole] = useState('');
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | error | done
  const [errorMsg, setErrorMsg] = useState('');
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    loadOptions();
  }, []);

  async function loadOptions() {
    setLoadError('');
    try {
      const [skillsRes, rolesRes] = await Promise.all([api.listSkills(), api.listRoles()]);
      setSkills(skillsRes.skills);
      setRoles(rolesRes.roles);
    } catch (err) {
      setLoadError(err.message);
    }
  }

  async function handleSearch() {
    setStatus('loading');
    setErrorMsg('');
    try {
      const data = await api.skillGap(currentSkills, targetRole);
      setResult(data);
      setStatus('done');
    } catch (err) {
      setErrorMsg(err.message);
      setStatus('error');
    }
  }

  const canSearch = currentSkills.length > 0 && targetRole && status !== 'loading';

  if (loadError) {
    return <ErrorState message={loadError} onRetry={loadOptions} />;
  }

  return (
    <div>
      <div className="field-row">
        <div className="field" style={{ flexBasis: '100%' }}>
          <label htmlFor="target-role">Target role</label>
          <select id="target-role" value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
            <option value="">Choose a role...</option>
            {roles.map((r) => (
              <option key={r.title} value={r.title}>
                {r.title} ({r.level})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field" style={{ marginBottom: 20 }}>
        <label>Your current skills</label>
        <SkillChipPicker skills={skills} selected={currentSkills} onChange={setCurrentSkills} />
      </div>

      <button type="button" className="btn-primary" disabled={!canSearch} onClick={handleSearch}>
        {status === 'loading' ? 'Finding path...' : 'Find skill gap'}
      </button>

      <div style={{ marginTop: 28 }}>
        {status === 'loading' && <LoadingState rows={4} />}

        {status === 'error' && <ErrorState message={errorMsg} onRetry={handleSearch} />}

        {status === 'done' && result.gaps.length === 0 && (
          <EmptyState
            title="No gap found"
            body={`Every skill "${result.targetRole}" requires is already reachable from what you selected, or the role's requirements were not found in the graph.`}
          />
        )}

        {status === 'done' && result.gaps.length > 0 && (
          <div>
            {result.gaps.map((gap) => (
              <div className="gap-card" key={gap.missingSkill}>
                <div className="gap-card-header">
                  <span className="gap-skill-name">{gap.missingSkill}</span>
                  <span className="hop-count">{gap.hops} step{gap.hops === 1 ? '' : 's'} away</span>
                </div>
                <div className="path-trail">
                  {gap.path.map((node, i) => (
                    <span key={`${node}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span className="waypoint-node">{node}</span>
                      {i < gap.path.length - 1 && <span className="arrow">&rarr;</span>}
                    </span>
                  ))}
                </div>
                {gap.resources.length > 0 && (
                  <div className="resource-list">
                    {gap.resources.map((r) => (
                      <a key={r.url} href={r.url} target="_blank" rel="noreferrer">
                        <span className="resource-type">{r.type}</span>
                        {r.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
