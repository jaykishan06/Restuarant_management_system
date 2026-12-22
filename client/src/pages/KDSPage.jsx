import React, { useState, useEffect } from 'react';
import KDSTicketCard from '../components/kds/KDSTicketCard';
import { useSocket, playKitchenChime } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { Flame, Bell, RefreshCw, CheckCircle2 } from 'lucide-react';

const KDSPage = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const fetchKitchenOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders?activeOnly=true');
      if (res.data.success) {
        setOrders(res.data.orders);
      }
    } catch (err) {
      console.error('Error fetching kitchen orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join_room', 'room:kds');

    socket.on('new_order', (data) => {
      console.log('[KDS] New order ticket arrived:', data);
      if (data.order) {
        setOrders((prev) => [data.order, ...prev.filter((o) => o._id !== data.order._id)]);
      }
    });

    socket.on('order_status_updated', (data) => {
      console.log('[KDS] Order status updated:', data);
      if (data.orderStatus === 'Completed' || data.orderStatus === 'Cancelled') {
        setOrders((prev) => prev.filter((o) => o._id !== data.orderId));
      } else {
        setOrders((prev) =>
          prev.map((o) => (o._id === data.orderId ? { ...o, orderStatus: data.orderStatus } : o))
        );
      }
    });

    return () => {
      socket.emit('leave_room', 'room:kds');
      socket.off('new_order');
      socket.off('order_status_updated');
    };
  }, [socket]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating order status');
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'All') return o.orderStatus !== 'Completed';
    return o.orderStatus === statusFilter;
  });

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 bg-pos-950 select-none">
      {/* 1. KDS Header & Sound controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pos-700/80 flex-shrink-0">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-pos-100 tracking-tight uppercase">Kitchen Expediter (KDS)</h2>
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800">
              {orders.length} ACTIVE TICKETS
            </span>
          </div>
          <p className="text-[11px] text-pos-400 mt-0.5">Live preparation board with audio bell chime</p>
        </div>

        {/* Action Controls & Sound Test */}
        <div className="flex items-center space-x-2">
          <button
            onClick={playKitchenChime}
            title="Test Kitchen Sound Alert Chime"
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-pos-900 hover:bg-pos-800 text-amber-400 text-xs font-mono font-semibold border border-pos-700 transition"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Test Chime</span>
          </button>

          <button
            onClick={fetchKitchenOrders}
            title="Refresh Tickets"
            className="p-1.5 rounded-lg bg-pos-900 hover:bg-pos-800 text-pos-400 hover:text-white border border-pos-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Status Filter Tabs */}
      <div className="flex items-center space-x-1.5 py-2.5 overflow-x-auto flex-shrink-0">
        <div className="flex items-center space-x-1 bg-pos-900/90 p-1 rounded-lg border border-pos-700">
          {['All', 'Pending', 'Preparing', 'Ready'].map((st) => {
            const count =
              st === 'All'
                ? orders.length
                : orders.filter((o) => o.orderStatus === st).length;

            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-semibold transition whitespace-nowrap active:translate-y-0.5 ${
                  statusFilter === st
                    ? 'bg-pos-800 text-pos-100 border border-pos-600/80 shadow-sm'
                    : 'text-pos-400 hover:text-white'
                }`}
              >
                <span>{st === 'Preparing' ? 'Cooking' : st}</span>
                <span className="text-[10px] font-mono font-bold bg-pos-950 px-1 py-0.2 rounded border border-pos-750">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Ticket Cards Grid */}
      <div className="flex-1 overflow-y-auto pr-1 mt-1">
        {filteredOrders.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-pos-500 text-xs text-center p-8">
            <CheckCircle2 className="w-10 h-10 stroke-[1.5] text-pos-600 mb-2" />
            <h4 className="text-xs font-bold text-pos-300 uppercase font-mono tracking-wider">Kitchen Line Clear</h4>
            <p className="text-pos-500 mt-0.5 max-w-xs text-[11px]">
              All active tickets have been prepared. Incoming tickets will chime automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pb-6">
            {filteredOrders.map((order) => (
              <KDSTicketCard
                key={order._id}
                order={order}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default KDSPage;
