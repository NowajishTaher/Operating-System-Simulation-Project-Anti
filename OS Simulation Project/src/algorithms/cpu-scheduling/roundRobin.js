import { buildCpuResult, normalizeProcesses } from './fcfs.js';

/**
 * Round Robin (RR) — Preemptive time-sliced scheduling
 * Enqueues new arrivals before re-queueing a preempted process.
 */
export function runRoundRobin(processes, { timeQuantum = 2 } = {}) {
  const quantum = Number(timeQuantum);
  if (!Number.isInteger(quantum) || quantum <= 0) {
    throw new Error('Time Quantum must be a positive integer (>= 1).');
  }

  const list = normalizeProcesses(processes);
  const sorted = [...list].sort(
    (a, b) => a.arrivalTime - b.arrivalTime || a.index - b.index
  );

  const remaining = new Map(list.map((p) => [p.index, p.burstTime]));
  const firstStart = new Map();
  const completion = new Map();
  const gantt = [];
  const readyQueue = [];

  let nextArrivalIdx = 0;
  let currentTime = 0;
  let completedCount = 0;

  const enqueueArrivalsUpTo = (time) => {
    while (nextArrivalIdx < sorted.length && sorted[nextArrivalIdx].arrivalTime <= time) {
      readyQueue.push(sorted[nextArrivalIdx]);
      nextArrivalIdx += 1;
    }
  };

  while (completedCount < list.length) {
    enqueueArrivalsUpTo(currentTime);

    if (readyQueue.length === 0) {
      const nextArrival = sorted[nextArrivalIdx].arrivalTime;
      gantt.push({
        id: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true,
      });
      currentTime = nextArrival;
      enqueueArrivalsUpTo(currentTime);
    }

    const chosen = readyQueue.shift();
    if (!firstStart.has(chosen.index)) {
      firstStart.set(chosen.index, currentTime);
    }

    const rem = remaining.get(chosen.index);
    const execTime = Math.min(quantum, rem);
    const nextTime = currentTime + execTime;

    gantt.push({
      id: chosen.id,
      start: currentTime,
      end: nextTime,
      isIdle: false,
    });

    const updatedRem = rem - execTime;
    remaining.set(chosen.index, updatedRem);
    currentTime = nextTime;

    // Enqueue processes that arrived during this time slice before re-enqueueing chosen.
    enqueueArrivalsUpTo(currentTime);

    if (updatedRem === 0) {
      completion.set(chosen.index, currentTime);
      completedCount += 1;
    } else {
      readyQueue.push(chosen);
    }
  }

  const metrics = new Map(
    list.map((p) => [
      p.index,
      { startTime: firstStart.get(p.index), completionTime: completion.get(p.index) },
    ])
  );

  return buildCpuResult(`Round Robin (RR, Q = ${quantum})`, list, gantt, metrics);
}
