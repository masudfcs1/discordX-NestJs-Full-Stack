import { getSocket } from './socket-client';

export function connectMessagingSocket(token: string) {
  return getSocket('/messaging', token);
}
