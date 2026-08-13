export function LoadingState({ rows = 3 }) {
  return (
    <div aria-live="polite" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="skeleton-row" key={i} style={{ width: `${90 - i * 12}%` }} />
      ))}
    </div>
  );
}

export function EmptyState({ title, body }) {
  return (
    <div className="state-block">
      <div className="state-title">{title}</div>
      <div>{body}</div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-block error">
      <div className="state-title">Something went wrong</div>
      <div>{message}</div>
      {onRetry && (
        <button type="button" className="btn-primary" style={{ marginTop: 14 }} onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
