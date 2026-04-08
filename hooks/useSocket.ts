'use client';

import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';

export function useSocket(userId?: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000';

    const newSocket = io(socketUrl, {
      transports: ['websocket'], // 🔥 better performance
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected:', newSocket.id);
      setIsConnected(true);

      if (userId) {
        newSocket.emit('user:join', userId);
      }
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket error:', err);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect(); // 🔥 better than close()
    };
  }, [userId]);

  return { socket, isConnected };
}