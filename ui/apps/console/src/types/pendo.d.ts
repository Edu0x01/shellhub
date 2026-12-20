export {};

declare global {
  interface PendoAgent {
    track: (event: string, properties?: Record<string, unknown>) => void;
  }

  interface Window {
    pendo?: PendoAgent;
  }
}
