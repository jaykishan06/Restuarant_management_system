import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, Delete, ShieldCheck, KeyRound } from 'lucide-react';

const PinPadModal = ({ isOpen, onClose, onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginWithPin } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
    }
  }, [isOpen]);

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError('');
      if (newPin.length === 4) {
        submitPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const submitPin = async (fullPin) => {
    setLoading(true);
    try {
      const user = await loginWithPin(fullPin);
      if (user) {
        if (onSuccess) onSuccess(user);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Staff PIN. Try again.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-xs p-5 shadow-pos-lg relative text-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-pos-400 hover:text-white p-1.5 rounded-lg hover:bg-pos-800 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-10 h-10 rounded-xl bg-pos-800 border border-pos-700 text-amber-400 mx-auto flex items-center justify-center mb-3 shadow-inner">
          <KeyRound className="w-5 h-5 stroke-[2.5]" />
        </div>

        <h3 className="text-base font-bold text-pos-100 uppercase tracking-wide">Staff Authorization</h3>
        <p className="text-[11px] text-pos-400 mb-4">Enter your 4-digit POS tablet PIN</p>

        {/* PIN Indicators */}
        <div className="flex justify-center space-x-3 mb-5">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                pin.length > index
                  ? 'bg-brand-500 scale-110 shadow-sm'
                  : 'bg-pos-950 border border-pos-700'
              }`}
            />
          ))}
        </div>

        {/* Error message */}
        {error && (
          <div className="text-xs font-medium text-rose-400 bg-rose-950/40 border border-rose-800/60 py-2 px-3 rounded-lg mb-3">
            {error}
          </div>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              disabled={loading}
              onClick={() => handleDigit(num.toString())}
              className="h-12 font-mono text-lg font-bold rounded-xl bg-pos-800 hover:bg-pos-750 active:bg-pos-700 active:translate-y-0.5 text-pos-100 border border-pos-700 shadow-keypad transition flex items-center justify-center select-none"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleClear}
            disabled={loading}
            className="h-12 text-[11px] font-mono font-bold uppercase rounded-xl bg-pos-850 hover:bg-pos-800 active:translate-y-0.5 text-pos-400 hover:text-white border border-pos-700/60 shadow-keypad transition flex items-center justify-center"
          >
            CLR
          </button>
          <button
            onClick={() => handleDigit('0')}
            disabled={loading}
            className="h-12 font-mono text-lg font-bold rounded-xl bg-pos-800 hover:bg-pos-750 active:bg-pos-700 active:translate-y-0.5 text-pos-100 border border-pos-700 shadow-keypad transition flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            disabled={loading}
            className="h-12 rounded-xl bg-pos-850 hover:bg-pos-800 active:translate-y-0.5 text-pos-400 hover:text-white border border-pos-700/60 shadow-keypad transition flex items-center justify-center"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 text-[10px] font-mono text-pos-400 flex items-center justify-center space-x-1">
          <ShieldCheck className="w-3 h-3 text-emerald-500" />
          <span>Waiter: 3333 • Kitchen: 4444 • Admin: 1111</span>
        </div>
      </div>
    </div>
  );
};

export default PinPadModal;
