import React, { useState } from 'react';
import { X, Check } from 'lucide-react';

const SplitBillModal = ({ grandTotal, isOpen, onClose, onConfirmSplit }) => {
  const [splitCount, setSplitCount] = useState(2);
  const [shares, setShares] = useState([
    { method: 'UPI', amount: Math.round((grandTotal / 2) * 100) / 100 },
    { method: 'Cash', amount: Math.round((grandTotal / 2) * 100) / 100 },
  ]);

  if (!isOpen) return null;

  const handleSplitCountChange = (count) => {
    const n = Math.max(2, Math.min(count, 10));
    setSplitCount(n);
    const perPerson = Math.round((grandTotal / n) * 100) / 100;
    const newShares = Array.from({ length: n }, (_, i) => ({
      method: i % 2 === 0 ? 'UPI' : 'Card',
      amount: perPerson,
    }));
    setShares(newShares);
  };

  const handleMethodChange = (index, method) => {
    const updated = [...shares];
    updated[index].method = method;
    setShares(updated);
  };

  const handleConfirm = () => {
    onConfirmSplit(shares);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-5 shadow-pos-lg relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-pos-700">
          <div>
            <h3 className="font-mono font-bold text-base text-pos-100 uppercase tracking-wide">Split Bill</h3>
            <p className="text-xs font-mono text-pos-400 mt-0.5">Grand Total: ₹{grandTotal}</p>
          </div>
          <button
            onClick={onClose}
            className="text-pos-400 hover:text-white p-1 rounded-lg hover:bg-pos-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Number of Ways Selector */}
        <div className="my-3">
          <label className="block text-[10px] font-mono uppercase tracking-wider text-pos-400 mb-1.5">
            Split Portions
          </label>
          <div className="grid grid-cols-4 gap-1.5 font-mono">
            {[2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleSplitCountChange(num)}
                className={`py-1.5 rounded-lg text-xs font-bold border transition ${
                  splitCount === num
                    ? 'bg-pos-800 text-pos-100 border-pos-600 shadow-sm'
                    : 'bg-pos-950 text-pos-400 border-pos-700 hover:text-white'
                }`}
              >
                {num} Ways
              </button>
            ))}
          </div>
        </div>

        {/* Share breakdowns */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono">
          {shares.map((share, idx) => (
            <div
              key={idx}
              className="p-2.5 rounded-lg bg-pos-850 border border-pos-700 flex items-center justify-between"
            >
              <div>
                <span className="text-[11px] text-pos-400">Guest #{idx + 1}</span>
                <div className="text-xs font-bold text-pos-100">₹{share.amount}</div>
              </div>

              {/* Payment Method toggle for this guest */}
              <div className="flex items-center space-x-1 bg-pos-950 p-0.5 rounded-lg border border-pos-700">
                {['Cash', 'Card', 'UPI'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleMethodChange(idx, m)}
                    className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                      share.method === m
                        ? 'bg-brand-500 text-white'
                        : 'text-pos-400 hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Confirm Split */}
        <div className="pt-3 mt-2 border-t border-pos-700">
          <button
            onClick={handleConfirm}
            className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-1.5"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Confirm Split ({splitCount} Guests)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SplitBillModal;
