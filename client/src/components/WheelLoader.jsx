export function WheelLoader({ size = 'sm' }) {
  return (
    <span className={`wh-loader wh-loader-${size}`}>
      <svg viewBox="0 0 64 64" className="wh-loader-svg" role="img" aria-label="Loading">
        <circle cx="32" cy="32" r="26" className="wh-loader-rim" />
        <g className="wh-loader-spokes">
          <line x1="32" y1="8" x2="32" y2="56" />
          <line x1="8" y1="32" x2="56" y2="32" />
          <line x1="14" y1="14" x2="50" y2="50" />
          <line x1="50" y1="14" x2="14" y2="50" />
        </g>
        <circle cx="32" cy="32" r="5" className="wh-loader-hub" />
      </svg>
    </span>
  );
}

export function WheelLoaderSlot({ label = 'Loading...' }) {
  return (
    <div className="wh-loader-slot" style={{ gridColumn: '1 / -1' }}>
      <WheelLoader size="lg" />
      <p>{label}</p>
    </div>
  );
}

export function WheelLoaderRow({ colSpan, label = 'Loading...' }) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <div className="wh-loader-row">
          <WheelLoader size="sm" /> {label}
        </div>
      </td>
    </tr>
  );
}

export function WheelLoaderOverlay({ label = 'Loading...' }) {
  return (
    <div className="wh-loader-overlay">
      <WheelLoader size="xl" />
      <p>{label}</p>
    </div>
  );
}
