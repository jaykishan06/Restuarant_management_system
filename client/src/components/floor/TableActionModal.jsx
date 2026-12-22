import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, ArrowRightLeft, Sparkles, Calendar, CheckCircle } from 'lucide-react';
import api from '../../api/axiosInstance';

const TableActionModal = ({
  table,
  isOpen,
  onClose,
  onRefresh,
  onOpenTransfer,
  onOpenReservation,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !table) return null;

  const handleTakeOrder = () => {
    onClose();
    navigate(`/pos?tableId=${table._id}`);
  };

  const handleMarkAvailable = async () => {
    try {
      await api.patch(`/tables/${table._id}/status`, { status: 'Available' });
      onRefresh();
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating table status');
    }
  };

  const activeOrder = table.currentOrder;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-5 shadow-pos-lg relative select-none">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-pos-700/80">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-mono font-bold text-lg text-pos-100">{table.tableNumber}</h3>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-pos-800 text-pos-400 border border-pos-700">
                {table.section}
              </span>
            </div>
            <p className="text-[11px] font-mono text-pos-400 mt-0.5">Capacity: {table.capacity} Guests</p>
          </div>
          <button
            onClick={onClose}
            className="text-pos-400 hover:text-white p-1.5 rounded-lg hover:bg-pos-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Order Summary if Occupied */}
        {table.status === 'Occupied' && activeOrder && (
          <div className="my-3.5 p-3 rounded-xl bg-pos-850 border border-pos-700">
            <div className="flex items-center justify-between text-xs font-mono font-semibold text-pos-300 mb-2">
              <span>#{activeOrder.orderNumber}</span>
              <span className="text-amber-400 uppercase text-[10px]">{activeOrder.orderStatus}</span>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1 pr-1 font-mono text-xs">
              {activeOrder.items?.map((it, idx) => (
                <div key={idx} className="flex justify-between py-0.5 border-b border-pos-750">
                  <span className="text-pos-300">
                    {it.quantity}x {it.name}
                  </span>
                  <span className="text-pos-100 font-semibold">₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>
            <div className="mt-2.5 pt-2 border-t border-pos-700 flex justify-between items-center font-mono">
              <span className="text-xs text-pos-400">Total with Taxes</span>
              <span className="text-sm font-bold text-emerald-400">₹{activeOrder.grandTotal}</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2 mt-4">
          <button
            onClick={handleTakeOrder}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{table.status === 'Occupied' ? 'View / Add to Order (POS)' : 'Open Order Ticket'}</span>
          </button>

          {table.status === 'Occupied' && (
            <button
              onClick={() => {
                onClose();
                onOpenTransfer(table);
              }}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-pos-800 hover:bg-pos-750 active:translate-y-0.5 text-pos-200 hover:text-white font-semibold text-xs border border-pos-700 transition"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />
              <span>Transfer / Merge Table</span>
            </button>
          )}

          {table.status === 'Needs Cleaning' && (
            <button
              onClick={handleMarkAvailable}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Mark Sanitized & Ready</span>
            </button>
          )}

          {table.status === 'Available' && (
            <button
              onClick={() => {
                onClose();
                onOpenReservation(table);
              }}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 rounded-xl bg-pos-800 hover:bg-pos-750 active:translate-y-0.5 text-amber-300 font-semibold text-xs border border-pos-700 transition"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Reserve Table</span>
            </button>
          )}

          {table.status !== 'Available' && table.status !== 'Needs Cleaning' && (
            <button
              onClick={handleMarkAvailable}
              className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-lg text-pos-400 hover:text-pos-200 text-[11px] font-mono transition"
            >
              <CheckCircle className="w-3 h-3" />
              <span>Reset to Available</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TableActionModal;
