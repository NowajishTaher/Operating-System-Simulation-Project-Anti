import { buildCpuResult, normalizeProcesses } from './fcfs.js';

/**
 * Shortest Job First (SJF) — Non-preemptive
 * Among all arrived processes, executes the one with the smallest burst time.
 */
export function runSJF(processes) {
  const list = normalizeProcesses(processes);
  const completed = new Set();
  const gantt = [];
  const metrics = new Map();

  let currentTime = 0;

  while (completed.size < list.length) {
    const ready = list.filter(
      (p) => !completed.has(p.index) && p.arrivalTime <= currentTime
    );

    if (ready.length === 0) {
      const nextArrival = Math.min(
        ...list.filter((p) => !completed.has(p.index)).map((p) => p.arrivalTime)
      );
      gantt.push({
        id: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true,
      });
      currentTime = nextArrival;
      continue;
    }

    ready.sort(
      (a, b) =>
        a.burstTime - b.burstTime ||
        a.arrivalTime - b.arrivalTime ||
        a.index - b.index
    );

    const chosen = ready[0];
    const startTime = currentTime;
    const completionTime = currentTime + chosen.burstTime;

    gantt.push({
      id: chosen.id,
      start: startTime,
      end: completionTime,
      isIdle: false,
    });

    metrics.set(chosen.index, { startTime, completionTime });
    completed.add(chosen.index);
    currentTime = completionTime;
  }

  return buildCpuResult('Shortest Job First (SJF — Non-Preemptive)', list, gantt, metrics);
}
