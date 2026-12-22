import React, { useState } from 'react';
import { X, ArrowRightLeft, Merge } from 'lucide-react';
import api from '../../api/axiosInstance';

const TableTransferModal = ({ sourceTable, tables = [], isOpen, onClose, onRefresh }) => {
  const [targetTableId, setTargetTableId] = useState('');
  const [action, setAction] = useState('transfer'); // 'transfer' | 'merge'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !sourceTable) return null;

  const candidateTables = tables.filter((t) => t._id !== sourceTable._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!targetTableId) {
      setError('Please select a destination table');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.post(`/tables/${sourceTable._id}/transfer`, {
        targetTableId,
        action,
      });
      onRefresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed');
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
          Transfer / Merge Table
        </h3>
        <p className="text-xs text-pos-400 mt-0.5 mb-4">
          Source Table: <span className="font-mono text-brand-400 font-bold">{sourceTable.tableNumber}</span> ({sourceTable.section})
        </p>

        {error && (
          <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Action Selector */}
          <div className="grid grid-cols-2 gap-1 bg-pos-950 p-1 rounded-xl border border-pos-700">
            <button
              type="button"
              onClick={() => setAction('transfer')}
              className={`flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                action === 'transfer' ? 'bg-pos-800 text-white shadow-sm border border-pos-600/80' : 'text-pos-400 hover:text-white'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-brand-400" />
              <span>Transfer</span>
            </button>
            <button
              type="button"
              onClick={() => setAction('merge')}
              className={`flex items-center justify-center space-x-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                action === 'merge' ? 'bg-pos-800 text-white shadow-sm border border-pos-600/80' : 'text-pos-400 hover:text-white'
              }`}
            >
              <Merge className="w-3.5 h-3.5 text-purple-400" />
              <span>Merge</span>
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
              Select Destination Table
            </label>
            <select
              value={targetTableId}
              onChange={(e) => setTargetTableId(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">-- Choose Target Table --</option>
              {candidateTables.map((t) => (
                <option
                  key={t._id}
                  value={t._id}
                  disabled={action === 'transfer' && t.status !== 'Available'}
                >
                  {t.tableNumber} ({t.section}) - [{t.status}] - {t.capacity}p
                  {action === 'transfer' && t.status !== 'Available' ? ' (Unavailable)' : ''}
                </option>
              ))}
            </select>
          </div>

          <p className="text-[11px] text-pos-400 leading-snug">
            {action === 'transfer'
              ? 'Transfers order to an available table and marks source table for cleaning.'
              : 'Merges both tables into a single dining party.'}
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition"
          >
            {loading ? 'Processing...' : `Confirm ${action === 'transfer' ? 'Transfer' : 'Merge'}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TableTransferModal;
