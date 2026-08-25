import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  pingLatency: number;
  lastEventTime: string | null;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [pingLatency, setPingLatency] = useState<number>(12);
  const [lastEventTime, setLastEventTime] = useState<string | null>(null);

  const queryClient = useQueryClient();

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const newSocket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      timeout: 10000,
    });

    newSocket.on('connect', () => {
      console.log('⚡ [Socket.IO] Connected to CSM Management Control Hub');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.warn('⚠️ [Socket.IO] Disconnected from hub');
      setIsConnected(false);
    });

    // Invalidate TanStack query cache on live updates
    newSocket.on('data_updated', payload => {
      console.log('⚡ [Socket.IO] Data Updated Event:', payload);
      setLastEventTime(new Date().toLocaleTimeString());
      queryClient.invalidateQueries();
    });

    newSocket.on('kpi_updated', payload => {
      console.log('⚡ [Socket.IO] KPI Updated Event:', payload);
      setLastEventTime(new Date().toLocaleTimeString());
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      queryClient.invalidateQueries({ queryKey: ['kpis'] });
    });

    newSocket.on('notification_created', payload => {
      console.log('⚡ [Socket.IO] Notification Event:', payload);
      setLastEventTime(new Date().toLocaleTimeString());
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    });

    newSocket.on('accreditation_updated', payload => {
      console.log('⚡ [Socket.IO] Accreditation Updated:', payload);
      setLastEventTime(new Date().toLocaleTimeString());
      queryClient.invalidateQueries({ queryKey: ['accreditation'] });
    });

    newSocket.on('audit_logged', payload => {
      setLastEventTime(new Date().toLocaleTimeString());
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    });

    // Ping check every 10 seconds for latency indicator
    const pingInterval = setInterval(() => {
      if (newSocket.connected) {
        const start = Date.now();
        newSocket.emit('ping_check', {}, () => {
          setPingLatency(Date.now() - start);
        });
      }
    }, 10000);

    setSocket(newSocket);

    return () => {
      clearInterval(pingInterval);
      newSocket.disconnect();
    };
  }, [queryClient]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        pingLatency,
        lastEventTime,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used within SocketProvider');
  return context;
};
