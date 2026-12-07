import React, { useState } from 'react';
import {
  Activity,
  Cpu,
  Disc,
  HardDrive,
  Home as HomeIcon,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import TaskManager from './pages/TaskManager.jsx';
import CPUScheduling from './pages/CPUScheduling.jsx';
import MemoryAllocation from './pages/MemoryAllocation.jsx';
import PageReplacement from './pages/PageReplacement.jsx';
import DiskScheduling from './pages/DiskScheduling.jsx';
import BankersAlgorithm from './pages/BankersAlgorithm.jsx';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      {
        id: 'home',
        label: 'Home',
        icon: HomeIcon,
        accent: 'var(--accent-primary)',
        categoryLabel: '',
      },
      {
        id: 'task-manager',
        label: 'Task Manager',
        icon: Activity,
        accent: 'var(--accent-task)',
        badge: 'Live',
        categoryLabel: 'Interactive Simulation',
      },
    ],
  },
  {
    label: 'Mandatory Algorithms',
    items: [
      {
        id: 'cpu',
        label: 'CPU Scheduling',
        icon: Cpu,
        accent: 'var(--accent-cpu)',
        badge: '6',
        categoryLabel: 'CPU Scheduling',
      },
      {
        id: 'memory',
        label: 'Memory Allocation',
        icon: HardDrive,
        accent: 'var(--accent-memory)',
        badge: '3',
        categoryLabel: 'Contiguous Memory',
      },
      {
        id: 'page',
        label: 'Page Replacement',
        icon: Layers,
        accent: 'var(--accent-page)',
        badge: '3',
        categoryLabel: 'Page Replacement',
      },
      {
        id: 'disk',
        label: 'Disk Scheduling',
        icon: Disc,
        accent: 'var(--accent-disk)',
        badge: '6',
        categoryLabel: 'Disk Scheduling',
      },
      {
        id: 'bankers',
        label: "Banker's Algorithm",
        icon: ShieldCheck,
        accent: 'var(--accent-banker)',
        badge: '1',
        categoryLabel: 'Deadlock Avoidance',
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentItem =
    ALL_NAV_ITEMS.find((item) => item.id === activePage) || ALL_NAV_ITEMS[0];

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <Home onNavigate={setActivePage} />;
      case 'task-manager':
        return <TaskManager />;
      case 'cpu':
        return <CPUScheduling />;
      case 'memory':
        return <MemoryAllocation />;
      case 'page':
        return <PageReplacement />;
      case 'disk':
        return <DiskScheduling />;
      case 'bankers':
        return <BankersAlgorithm />;
      default:
        return <Home onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        navGroups={NAV_GROUPS}
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main">
        <Navbar
          activePageTitle={currentItem.label}
          activeCategoryLabel={currentItem.categoryLabel}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="app-content">{renderPage()}</main>
      </div>
    </div>
  );
}
