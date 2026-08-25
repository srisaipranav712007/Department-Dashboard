import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { Wifi, WifiOff } from 'lucide-react';

export const LivePulseIndicator: React.FC = () => {
  const { isConnected, pingLatency, lastEventTime } = useSocket();

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold backdrop-blur-md transition-all ${
        isConnected
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
          : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
      }`}
      title={isConnected ? `Live WebSocket Connected (Latency: ${pingLatency}ms)` : 'Disconnected from server'}
    >
      <div className="relative flex items-center justify-center">
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            isConnected ? 'bg-emerald-500' : 'bg-rose-500'
          }`}
        />
        {isConnected && (
          <span className="absolute w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping opacity-75" />
        )}
      </div>

      <span className="font-bold flex items-center gap-1">
        {isConnected ? '● Live Data' : 'Disconnected'}
      </span>

      {isConnected && (
        <span className="hidden sm:inline-block text-[11px] font-normal opacity-80 pl-1 border-l border-emerald-500/30">
          {pingLatency}ms
        </span>
      )}
    </div>
  );
};
