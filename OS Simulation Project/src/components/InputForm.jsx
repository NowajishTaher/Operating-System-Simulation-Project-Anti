import React from 'react';
import { AlertCircle, Play, RotateCcw } from 'lucide-react';

export default function InputForm({
  title = 'Simulation Input',
  subtitle,
  error,
  onSubmit,
  onReset,
  submitLabel = 'Run Simulation',
  resetLabel = 'Load Sample',
  extraActions,
  children,
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit();
  };

  return (
    <form className="card sim-stack" onSubmit={handleFormSubmit} noValidate>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div>
          <h3 className="card-title">{title}</h3>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>

        <div className="btn-row">
          {extraActions}
          {onReset && (
            <button type="button" className="btn btn-secondary" onClick={onReset}>
              <RotateCcw size={15} />
              <span>{resetLabel}</span>
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            <Play size={15} />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{error}</span>
        </div>
      )}

      {children}
    </form>
  );
}
