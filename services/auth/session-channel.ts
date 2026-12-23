const CHANNEL_NAME = "doctor-tracker-auth";

export type SessionEndReason = "logout" | "expired";

export function broadcastSessionEnd(reason: SessionEndReason): void {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage(reason);
  channel.close();
}

/** Notifies this tab when another tab ends the session. Returns an unsubscribe function. */
export function subscribeToSessionEnd(listener: (reason: SessionEndReason) => void): () => void {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.onmessage = (event: MessageEvent<SessionEndReason>) => listener(event.data);
  return () => channel.close();
}
