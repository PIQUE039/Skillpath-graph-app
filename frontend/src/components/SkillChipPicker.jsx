import { useMemo, useState } from 'react';

export default function SkillChipPicker({ skills, selected, onChange }) {
  const [query, setQuery] = useState('');

  function toggle(name) {
    if (selected.includes(name)) {
      onChange(selected.filter((s) => s !== name));
    } else {
      onChange([...selected, name]);
    }
  }

  function remove(name) {
    onChange(selected.filter((s) => s !== name));
  }

  function clearAll() {
    onChange([]);
  }

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? skills.filter((s) => s.name.toLowerCase().includes(q)) : skills;
    const byCategory = new Map();
    filtered.forEach((s) => {
      const cat = s.category || 'Other';
      if (!byCategory.has(cat)) byCategory.set(cat, []);
      byCategory.get(cat).push(s);
    });
    return [...byCategory.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [skills, query]);

  if (skills.length === 0) {
    return <div className="missing-inline">No skills loaded yet.</div>;
  }

  return (
    <div>
      <div className="selected-summary">
        <div className="selected-summary-header">
          <span className="selected-summary-label">
            {selected.length === 0 ? 'No skills selected' : `${selected.length} selected`}
          </span>
          {selected.length > 0 && (
            <button type="button" className="clear-all-btn" onClick={clearAll}>
              Clear all
            </button>
          )}
        </div>
        {selected.length === 0 ? (
          <div className="selected-summary-empty">Pick skills from the list below to get started.</div>
        ) : (
          <div className="selected-summary-chips">
            {selected.map((name) => (
              <span className="chip selected removable" key={name}>
                {name}
                <button
                  type="button"
                  className="chip-remove"
                  aria-label={`Remove ${name}`}
                  onClick={() => remove(name)}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <input
        type="text"
        className="skill-search-input"
        placeholder="Search skills to add..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search skills"
      />

      <div className="chip-picker-groups" role="group" aria-label="Available skills">
        {grouped.length === 0 && (
          <div className="missing-inline" style={{ padding: '12px 2px' }}>
            No skills match "{query}".
          </div>
        )}
        {grouped.map(([category, items]) => (
          <div className="category-group" key={category}>
            <div className="category-label">{category}</div>
            <div className="chip-picker">
              {items.map((s) => (
                <button
                  type="button"
                  key={s.name}
                  className={`chip${selected.includes(s.name) ? ' selected' : ''}`}
                  onClick={() => toggle(s.name)}
                  aria-pressed={selected.includes(s.name)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
