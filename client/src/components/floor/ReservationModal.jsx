import React, { useState } from 'react';
import { X, Calendar, User, Phone, Users } from 'lucide-react';
import api from '../../api/axiosInstance';

const ReservationModal = ({ table, isOpen, onClose, onRefresh }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [partySize, setPartySize] = useState(table ? table.capacity : 2);
  const [reservationTime, setReservationTime] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !table) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !reservationTime) {
      setError('Please fill in guest name, phone, and booking time');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.post('/reservations', {
        table: table._id,
        customerName,
        customerPhone,
        partySize: Number(partySize),
        reservationTime: new Date(reservationTime),
        specialNotes,
      });
      onRefresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating reservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-5 shadow-pos-lg relative select-none">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-pos-400 hover:text-white p-1.5 rounded-lg hover:bg-pos-800 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-mono font-bold text-base text-pos-100 uppercase tracking-wide">
          Reserve Table {table.tableNumber}
        </h3>
        <p className="text-xs text-pos-400 mt-0.5 mb-4">
          {table.section} • Capacity: {table.capacity} Guests
        </p>

        {error && (
          <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
              Guest Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-pos-500 absolute left-3 top-2.5" />
              <input
                type="text"
                required
                placeholder="e.g. S. Sen"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
              Contact Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-pos-500 absolute left-3 top-2.5" />
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
                Party Size
              </label>
              <input
                type="number"
                min="1"
                max={table.capacity + 2}
                required
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
                Booking Time
              </label>
              <input
                type="datetime-local"
                required
                value={reservationTime}
                onChange={(e) => setReservationTime(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2 py-2 text-[11px] font-mono text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
              Special Notes
            </label>
            <textarea
              rows="2"
              placeholder="e.g. Window booth requested, celebration"
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 active:translate-y-0.5 text-pos-950 font-bold text-xs shadow-sm transition"
          >
            {loading ? 'Confirming...' : 'Save Reservation'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReservationModal;
