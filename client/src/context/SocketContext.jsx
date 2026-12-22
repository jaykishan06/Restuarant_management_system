import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

// Clean Web Audio API synthesis for Kitchen Bell / Alert Chime
export const playKitchenChime = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    // Tone 1: High crisp ding (880Hz - A5)
    osc1.frequency.setValueAtTime(880, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.15);

    // Tone 2: Harmonic shimmer
    osc2.frequency.setValueAtTime(1320, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.25);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.85);
    osc2.stop(ctx.currentTime + 0.85);
  } catch (err) {
    console.warn('Audio chime playback error:', err);
  }
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const s = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });

    s.on('connect', () => {
      console.log('[Socket] Connected to RMS Real-time Engine:', s.id);
      setIsConnected(true);
    });

    s.on('disconnect', () => {
      console.log('[Socket] Disconnected from RMS Real-time Engine');
      setIsConnected(false);
    });

    // Global listener for new orders to trigger kitchen chime
    s.on('new_order', (data) => {
      console.log('[Socket] Live new order received:', data);
      playKitchenChime();
      setActiveAlert({
        type: 'new_order',
        title: `New Order: #${data.order?.orderNumber}`,
        message: `${data.order?.orderType} - ${data.order?.items?.length} items`,
        timestamp: new Date(),
      });
      setTimeout(() => setActiveAlert(null), 5000);
    });

    // Global listener for low stock alert
    s.on('low_stock_alert', (items) => {
      console.warn('[Socket] Low inventory alert:', items);
      setActiveAlert({
        type: 'low_stock',
        title: '⚠️ Low Inventory Alert',
        message: `${items.map((i) => i.name).join(', ')} is running low!`,
        timestamp: new Date(),
      });
      setTimeout(() => setActiveAlert(null), 6000);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected, activeAlert, playKitchenChime }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
