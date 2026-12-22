import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { Bell, AlertTriangle, X } from 'lucide-react';

const AlertBanner = () => {
  const { activeAlert } = useSocket();

  if (!activeAlert) return null;

  const isOrder = activeAlert.type === 'new_order';

  return (
    <aside aria-label="System Notifications" className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
      <div
        className={`flex items-center space-x-3 p-4 rounded-2xl shadow-2xl border backdrop-blur-md ${
          isOrder
            ? 'bg-slate-900/95 border-brand-500/50 text-white'
            : 'bg-slate-900/95 border-amber-500/50 text-white'
        }`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            isOrder ? 'bg-brand-500/20 text-brand-400' : 'bg-amber-500/20 text-amber-400'
          }`}
        >
          {isOrder ? <Bell className="w-5 h-5 animate-pulse" /> : <AlertTriangle className="w-5 h-5 animate-pulse" />}
        </div>
        <div>
          <h4 className="text-sm font-bold text-white">{activeAlert.title}</h4>
          <p className="text-xs text-slate-300">{activeAlert.message}</p>
        </div>
      </div>
    </aside>
  );
};

export default AlertBanner;
