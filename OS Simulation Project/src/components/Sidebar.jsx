import React from 'react';
import { Cpu, X } from 'lucide-react';

export default function Sidebar({
  navGroups,
  activePage,
  onNavigate,
  isOpen,
  onClose,
}) {
  const handleSelect = (pageId) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Cpu size={20} />
          </div>
          <div className="sidebar-brand-text">
            <h1>OS Sim Lab</h1>
            <span>Algorithm Visualizer</span>
          </div>
          {isOpen && (
            <button
              type="button"
              className="navbar-menu-btn"
              style={{ marginLeft: 'auto' }}
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {navGroups.map((group) => (
          <div key={group.label} className="sidebar-group">
            <div className="sidebar-group-label">{group.label}</div>
            <div className="sidebar-nav">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    style={{ '--nav-accent': item.accent }}
                    onClick={() => handleSelect(item.id)}
                  >
                    <span className="nav-item-icon">
                      <Icon size={18} />
                    </span>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="nav-item-badge">{item.badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="sidebar-footer">
          Frontend-only OS simulator • 5 mandatory algorithm areas + Task Manager
        </div>
      </aside>
    </>
  );
}
