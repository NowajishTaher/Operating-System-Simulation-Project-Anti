import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function AlgorithmCard({
  title,
  description,
  icon: Icon,
  countLabel,
  tags = [],
  accentColor = 'var(--accent-primary)',
  onClick,
}) {
  return (
    <button
      type="button"
      className="algo-card"
      style={{ '--card-accent': accentColor }}
      onClick={onClick}
    >
      <div className="algo-card-top">
        <div
          className="algo-card-icon"
          style={{
            color: accentColor,
            background: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
          }}
        >
          <Icon size={21} />
        </div>
        {countLabel && <span className="algo-card-count">{countLabel}</span>}
      </div>

      <div>
        <h3>{title}</h3>
      </div>

      <p>{description}</p>

      {tags.length > 0 && (
        <div className="algo-card-tags">
          {tags.map((tag) => (
            <span key={tag} className="algo-tag">
              {tag}
            </span>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '0.83rem',
          fontWeight: 600,
          color: accentColor,
          marginTop: '4px',
        }}
      >
        <span>Open Simulator</span>
        <ArrowRight size={15} />
      </div>
    </button>
  );
}
