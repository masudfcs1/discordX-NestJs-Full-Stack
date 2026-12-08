import { getSocket } from './socket-client';

export function connectNotificationSocket(token: string) {
  return getSocket('/notifications', token);
}
