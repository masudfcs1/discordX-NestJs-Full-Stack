import { getSocket } from './socket-client';

export function connectPresenceSocket(token: string) {
  return getSocket('/presence', token);
}
