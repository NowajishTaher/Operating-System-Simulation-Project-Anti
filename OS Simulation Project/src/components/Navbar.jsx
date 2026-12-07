import React from 'react';
import { Menu, Terminal } from 'lucide-react';

export default function Navbar({ activePageTitle, activeCategoryLabel, onOpenMenu }) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <nav className="navbar-breadcrumb" aria-label="Breadcrumb">
          <span>OS Simulation Lab</span>
          {activeCategoryLabel && (
            <>
              <span>/</span>
              <span>{activeCategoryLabel}</span>
            </>
          )}
          <span>/</span>
          <strong>{activePageTitle}</strong>
        </nav>
      </div>

      <div className="navbar-right">
        <div className="navbar-pill">
          <span className="navbar-pill-dot" aria-hidden="true" />
          <Terminal size={14} />
          <span>Client-Side JS Engine</span>
        </div>
      </div>
    </header>
  );
}
