import React from 'react';
import {
  Activity,
  Cpu,
  Disc,
  HardDrive,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import AlgorithmCard from '../components/AlgorithmCard.jsx';

const MODULES = [
  {
    id: 'cpu',
    title: 'CPU Scheduling',
    description:
      'Simulate process execution order, Gantt charts, waiting time, turnaround time, and CPU utilization.',
    icon: Cpu,
    countLabel: '6 Methods',
    tags: ['FCFS', 'SJF', 'SRTF', 'Priority (P & NP)', 'Round Robin'],
    accentColor: 'var(--accent-cpu)',
  },
  {
    id: 'memory',
    title: 'Contiguous Memory Allocation',
    description:
      'Visualize how processes are placed into memory blocks and inspect internal and external fragmentation.',
    icon: HardDrive,
    countLabel: '3 Algorithms',
    tags: ['First Fit', 'Best Fit', 'Worst Fit'],
    accentColor: 'var(--accent-memory)',
  },
  {
    id: 'page',
    title: 'Page Replacement',
    description:
      'Track page frames step-by-step across a reference string and calculate page faults, hits, and ratios.',
    icon: Layers,
    countLabel: '3 Algorithms',
    tags: ['FIFO', 'LRU', 'Optimal'],
    accentColor: 'var(--accent-page)',
  },
  {
    id: 'disk',
    title: 'Disk Scheduling',
    description:
      'Plot disk head movement across cylinders and measure total and average seek distances.',
    icon: Disc,
    countLabel: '6 Algorithms',
    tags: ['FCFS', 'SSTF', 'SCAN', 'C-SCAN', 'LOOK', 'C-LOOK'],
    accentColor: 'var(--accent-disk)',
  },
  {
    id: 'bankers',
    title: "Banker's Algorithm",
    description:
      'Compute the Need matrix, run the safety check, and detect a valid safe sequence to avoid deadlock.',
    icon: ShieldCheck,
    countLabel: 'Deadlock Avoidance',
    tags: ['Need Matrix', 'Safety Check', 'Safe Sequence'],
    accentColor: 'var(--accent-banker)',
  },
  {
    id: 'task-manager',
    title: 'Task Manager Simulation',
    description:
      'Watch simulated processes transition through Ready, Running, and Completed states tick-by-tick.',
    icon: Activity,
    countLabel: 'Interactive View',
    tags: ['Live States', 'Step Playback', 'Reuses CPU Schedulers'],
    accentColor: 'var(--accent-task)',
  },
];

export default function Home({ onNavigate }) {
  return (
    <div className="sim-stack">
      <section className="hero-banner">
        <span className="page-badge">Operating System Simulation Project</span>
        <h2>Interactive OS Algorithm &amp; Process Simulator</h2>
        <p>
          Enter custom inputs, run real client-side JavaScript implementations of all
          mandatory operating system algorithms, and inspect live timelines,
          memory blocks, frame matrices, disk plots, and process states.
        </p>
        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('cpu')}
          >
            <Play size={16} />
            <span>Start CPU Scheduling</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('task-manager')}
          >
            <Activity size={16} />
            <span>Open Task Manager Simulation</span>
          </button>
        </div>
      </section>

      <section className="algo-grid" aria-label="Simulation Modules">
        {MODULES.map((mod) => (
          <AlgorithmCard
            key={mod.id}
            title={mod.title}
            description={mod.description}
            icon={mod.icon}
            countLabel={mod.countLabel}
            tags={mod.tags}
            accentColor={mod.accentColor}
            onClick={() => onNavigate(mod.id)}
          />
        ))}
      </section>
    </div>
  );
}
