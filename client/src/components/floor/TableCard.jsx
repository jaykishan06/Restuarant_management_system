import React from 'react';
import { Users, UserCheck, ReceiptText, Sparkles, Clock, Calendar } from 'lucide-react';

const TableCard = ({ table, onClick }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Available':
        return {
          leftBar: 'border-l-emerald-500',
          badge: 'bg-emerald-950/80 text-emerald-400 border-emerald-800/80',
          dot: 'bg-emerald-500',
          label: 'AVAILABLE',
        };
      case 'Occupied':
        return {
          leftBar: 'border-l-rose-500',
          badge: 'bg-rose-950/80 text-rose-300 border-rose-800/80',
          dot: 'bg-rose-500',
          label: 'OCCUPIED',
        };
      case 'Reserved':
        return {
          leftBar: 'border-l-amber-500',
          badge: 'bg-amber-950/80 text-amber-300 border-amber-800/80',
          dot: 'bg-amber-500',
          label: 'RESERVED',
        };
      case 'Needs Cleaning':
      default:
        return {
          leftBar: 'border-l-sky-500',
          badge: 'bg-sky-950/80 text-sky-300 border-sky-800/80',
          dot: 'bg-sky-500',
          label: 'CLEANING',
        };
    }
  };

  const config = getStatusConfig(table.status);
  const activeOrder = table.currentOrder;

  return (
    <div
      onClick={() => onClick(table)}
      className={`relative flex flex-col justify-between p-3.5 rounded-xl border border-pos-700 bg-pos-850 hover:bg-pos-800 border-l-4 ${config.leftBar} shadow-pos cursor-pointer transition active:translate-y-0.5 select-none`}
    >
      {/* Top Header: Table Number & Status Pill */}
      <div className="flex items-center justify-between pb-2 border-b border-pos-700/60">
        <div className="flex items-center space-x-2">
          <span className="font-mono font-bold text-base text-pos-100 tracking-tight">
            {table.tableNumber}
          </span>
          <span className="text-[10px] font-mono text-pos-400 uppercase tracking-wider px-1.5 py-0.5 rounded bg-pos-900 border border-pos-750">
            {table.section}
          </span>
        </div>

        {/* Status Pill */}
        <div className={`flex items-center space-x-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${config.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          <span>{config.label}</span>
        </div>
      </div>

      {/* Middle: Active ticket or table readiness details */}
      <div className="my-2.5 min-h-[50px] flex flex-col justify-center">
        {table.status === 'Occupied' && activeOrder ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-pos-300 flex items-center space-x-1">
                <ReceiptText className="w-3.5 h-3.5 text-brand-400" />
                <span>#{activeOrder.orderNumber ? activeOrder.orderNumber.slice(-4) : 'TICKET'}</span>
              </span>
              <span className="font-mono text-xs font-bold text-emerald-400">
                ₹{activeOrder.grandTotal || 0}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-pos-400 font-mono">
              <span>{activeOrder.items?.length || 0} items</span>
              <span className="text-amber-400 font-medium uppercase text-[10px]">{activeOrder.orderStatus}</span>
            </div>
          </div>
        ) : table.status === 'Needs Cleaning' ? (
          <div className="flex items-center space-x-2 text-sky-400 text-xs font-medium py-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Table vacated • Tap to mark ready</span>
          </div>
        ) : table.status === 'Reserved' ? (
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-medium py-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Guest reservation assigned</span>
          </div>
        ) : (
          <div className="text-pos-400 text-xs py-1">
            <span className="text-emerald-500/90 font-medium">Ready for seating</span> • Tap to order
          </div>
        )}
      </div>

      {/* Bottom Footer: Capacity & Waiter Assignment */}
      <div className="flex items-center justify-between text-[11px] font-mono text-pos-400 pt-2 border-t border-pos-700/60">
        <span className="flex items-center space-x-1 text-pos-300">
          <Users className="w-3 h-3 text-pos-400" />
          <span>{table.capacity}p</span>
        </span>

        <span className="flex items-center space-x-1 truncate max-w-[120px]">
          <UserCheck className="w-3 h-3 text-pos-400" />
          <span className="truncate">{table.assignedWaiter ? table.assignedWaiter.name.split(' ')[0] : 'Unassigned'}</span>
        </span>

        {table.isMerged && (
          <span className="text-purple-400 font-mono text-[9px] px-1 rounded bg-purple-950/60 border border-purple-800">
            MERGED
          </span>
        )}
      </div>
    </div>
  );
};

export default TableCard;
