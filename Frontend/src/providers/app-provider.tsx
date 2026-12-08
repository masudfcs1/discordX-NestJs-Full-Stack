'use client';

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/hooks/use-app-store';
import { baseApi } from '@/services/api/base-api';
import { connectNotificationSocket } from '@/services/socket/notification-socket';
import { connectPresenceSocket } from '@/services/socket/presence-socket';
import { disconnectAllSockets } from '@/services/socket/socket-client';
import { store } from '@/store';
import { hydrateAuth } from '@/store/slices/auth-slice';

function SocketAndAuthLifecycle({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { accessToken, isAuthenticated, hydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (!hydrated) {
      dispatch(hydrateAuth());
    }
  }, [dispatch, hydrated]);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      disconnectAllSockets();
      return;
    }

    const presenceSocket = connectPresenceSocket(accessToken);
    const notifSocket = connectNotificationSocket(accessToken);

    const onPresenceUpdate = () => {
      dispatch(baseApi.util.invalidateTags(['ServerDetail', 'Friends']));
    };
    const onNewNotification = () => {
      dispatch(baseApi.util.invalidateTags(['Notifications']));
    };

    presenceSocket.on('presence:updated', onPresenceUpdate);
    notifSocket.on('notification:new', onNewNotification);

    return () => {
      presenceSocket.off('presence:updated', onPresenceUpdate);
      notifSocket.off('notification:new', onNewNotification);
    };
  }, [accessToken, isAuthenticated, dispatch]);

  return <>{children}</>;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SocketAndAuthLifecycle>{children}</SocketAndAuthLifecycle>
    </Provider>
  );
}
