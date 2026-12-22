import React from 'react';
import ElapsedTimer from './ElapsedTimer';
import { ChefHat, CheckCircle2, Utensils } from 'lucide-react';

const KDSTicketCard = ({ order, onStatusChange }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Pending':
        return {
          topBar: 'bg-amber-500',
          badge: 'bg-amber-950/80 text-amber-300 border-amber-800/80',
          label: 'PENDING',
        };
      case 'Preparing':
        return {
          topBar: 'bg-blue-500',
          badge: 'bg-blue-950/80 text-blue-300 border-blue-800/80',
          label: 'COOKING',
        };
      case 'Ready':
        return {
          topBar: 'bg-emerald-500',
          badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80',
          label: 'READY',
        };
      case 'Served':
      default:
        return {
          topBar: 'bg-pos-600',
          badge: 'bg-pos-800 text-pos-300 border-pos-700',
          label: 'SERVED',
        };
    }
  };

  const config = getStatusConfig(order.orderStatus);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-pos-700 bg-pos-850 shadow-pos overflow-hidden select-none">
      {/* 1. Hardware Top Strip & Ticket Header */}
      <div>
        <div className={`h-1.5 w-full ${config.topBar}`} />
        <div className="p-3 border-b border-pos-700/80 bg-pos-900 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-base font-black text-pos-100">
                #{order.orderNumber.slice(-4)}
              </span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${config.badge}`}>
                {config.label}
              </span>
            </div>
            <div className="text-xs font-mono font-semibold text-pos-200 mt-0.5">
              {order.orderType === 'Dine-In' ? (
                <span className="text-brand-400 font-bold">
                  TABLE {order.table ? order.table.tableNumber : 'DINE-IN'}
                </span>
              ) : (
                <span className="uppercase text-amber-400 font-bold">{order.orderType}</span>
              )}
              <span className="text-pos-500 font-normal ml-1">
                • {order.waiter?.name ? order.waiter.name.split(' ')[0] : 'Staff'}
              </span>
            </div>
          </div>

          {/* Live Stopwatch */}
          <ElapsedTimer startedAt={order.kitchenTimer?.startedAt || order.createdAt} />
        </div>
      </div>

      {/* 2. Commercial Kitchen Item Lines */}
      <div className="p-3 space-y-2.5 flex-1 overflow-y-auto max-h-72">
        {order.items?.map((item, idx) => (
          <div
            key={idx}
            className="pb-2 border-b border-pos-750 last:border-b-0 last:pb-0"
          >
            <div className="flex items-start space-x-2">
              <span className="w-5 h-5 rounded bg-pos-900 border border-pos-700 flex items-center justify-center font-mono font-bold text-xs text-brand-400 flex-shrink-0">
                {item.quantity}
              </span>
              <div className="flex-1">
                <h5 className="text-xs font-bold text-pos-100 uppercase leading-snug">
                  {item.name}
                </h5>
                {item.spiceLevel && (
                  <span className="text-[10px] font-mono text-amber-400">
                    🌶️ {item.spiceLevel}
                  </span>
                )}
                {item.selectedAddOns?.length > 0 && (
                  <div className="text-[10px] font-mono text-pos-400">
                    +{item.selectedAddOns.map((a) => a.name).join(', ')}
                  </div>
                )}
              </div>
            </div>

            {/* Cook Notes Box */}
            {item.kitchenNotes && (
              <div className="mt-1 ml-7 text-[10px] font-mono text-amber-300 bg-amber-950/60 border border-amber-800/80 px-2 py-0.5 rounded">
                NOTE: {item.kitchenNotes}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 3. Action Bump Button */}
      <div className="p-2.5 border-t border-pos-700/80 bg-pos-900">
        {order.orderStatus === 'Pending' && (
          <button
            onClick={() => onStatusChange(order._id, 'Preparing')}
            className="w-full py-2.5 px-3 rounded-lg bg-amber-600 hover:bg-amber-500 active:translate-y-0.5 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-1.5 transition font-mono uppercase"
          >
            <ChefHat className="w-4 h-4" />
            <span>Start Cooking</span>
          </button>
        )}

        {order.orderStatus === 'Preparing' && (
          <button
            onClick={() => onStatusChange(order._id, 'Ready')}
            className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:translate-y-0.5 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-1.5 transition font-mono uppercase"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Ready</span>
          </button>
        )}

        {order.orderStatus === 'Ready' && (
          <button
            onClick={() => onStatusChange(order._id, 'Served')}
            className="w-full py-2.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 active:translate-y-0.5 text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-1.5 transition font-mono uppercase"
          >
            <Utensils className="w-4 h-4" />
            <span>Delivered</span>
          </button>
        )}

        {order.orderStatus === 'Served' && (
          <div className="py-2 text-center text-[11px] font-mono text-pos-400 bg-pos-950 rounded-lg border border-pos-750">
            Awaiting Checkout
          </div>
        )}
      </div>
    </div>
  );
};

export default KDSTicketCard;
