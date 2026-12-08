import { io, Socket } from 'socket.io-client';

const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:5000';

const sockets = new Map<string, Socket>();

export function getSocket(namespace: string, token: string): Socket {
  const existing = sockets.get(namespace);
  if (existing) {
    if (!existing.connected) {
      existing.auth = { token };
      existing.connect();
    }
    return existing;
  }

  const socket = io(`${WS_BASE_URL}${namespace}`, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  sockets.set(namespace, socket);
  return socket;
}

export function disconnectAllSockets(): void {
  for (const socket of sockets.values()) {
    socket.disconnect();
  }
  sockets.clear();
}
