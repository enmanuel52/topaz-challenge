const MIN_MS = 300;
const MAX_MS = 800;

export type Latency = () => Promise<void>;

/** Makes loading states visible, as a real network would. */
export const networkLatency: Latency = () =>
  new Promise((resolve) => {
    setTimeout(resolve, MIN_MS + Math.random() * (MAX_MS - MIN_MS));
  });

export const noLatency: Latency = () => Promise.resolve();
