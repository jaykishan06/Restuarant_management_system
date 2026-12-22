import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Flame, KeyRound, Mail, Lock, ArrowRight, ShieldCheck, Check, Delete } from 'lucide-react';

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('pin'); // 'pin' | 'email'
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('admin@rms.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginWithPin, loginWithEmail } = useAuth();
  const navigate = useNavigate();

  const handlePinDigit = (digit) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      setError('');
      if (newPin.length === 4) {
        submitPin(newPin);
      }
    }
  };

  const submitPin = async (fullPin) => {
    setLoading(true);
    setError('');
    try {
      const user = await loginWithPin(fullPin);
      if (user) {
        if (user.role === 'Kitchen') navigate('/kds');
        else if (user.role === 'Waiter') navigate('/floor');
        else navigate('/floor');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Staff PIN. Please try again.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await loginWithEmail(email, password);
      if (user) {
        if (user.role === 'Kitchen') navigate('/kds');
        else navigate('/floor');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (roleEmail, rolePass, rolePin) => {
    if (activeTab === 'pin') {
      setPin(rolePin);
      submitPin(rolePin);
    } else {
      setEmail(roleEmail);
      setPassword(rolePass);
    }
  };

  return (
    <div className="min-h-screen bg-pos-950 flex flex-col items-center justify-center p-4 select-none">
      <div className="w-full max-w-sm">
        {/* Terminal Header */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-pos-900 border border-pos-700 text-pos-400 text-[10px] font-mono uppercase tracking-widest mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>Station #01 • Online</span>
          </div>
          <h2 className="text-xl font-black text-pos-100 uppercase tracking-wider">Royal Feast</h2>
          <p className="text-xs text-pos-400 mt-0.5">Restaurant Management & POS</p>
        </div>

        {/* Terminal Chassis */}
        <div className="bg-pos-900 border border-pos-700 rounded-2xl p-5 shadow-pos-lg">
          {/* Hardware Tab Switcher */}
          <div className="grid grid-cols-2 gap-1 bg-pos-950 p-1 rounded-xl border border-pos-700/80 mb-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('pin');
                setError('');
              }}
              className={`flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'pin'
                  ? 'bg-pos-800 text-white shadow-sm border border-pos-600/60'
                  : 'text-pos-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              <span>Staff PIN</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('email');
                setError('');
              }}
              className={`flex items-center justify-center space-x-2 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'email'
                  ? 'bg-pos-800 text-white shadow-sm border border-pos-600/60'
                  : 'text-pos-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-brand-400" />
              <span>Manager Login</span>
            </button>
          </div>

          {error && (
            <div className="text-xs font-medium text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-lg mb-4 text-center">
              {error}
            </div>
          )}

          {/* TAB 1: FAST 4-DIGIT PIN PAD */}
          {activeTab === 'pin' ? (
            <div>
              <p className="text-[11px] font-mono text-center text-pos-400 mb-3 uppercase tracking-wider">
                Enter 4-Digit Staff Passcode
              </p>

              {/* 4-Slot Recessed Indicator */}
              <div className="flex justify-center space-x-3 mb-5">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                      pin.length > idx
                        ? 'bg-brand-500 scale-110 shadow-sm'
                        : 'bg-pos-950 border border-pos-700'
                    }`}
                  />
                ))}
              </div>

              {/* Tactile Keypad */}
              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <button
                    key={n}
                    type="button"
                    disabled={loading}
                    onClick={() => handlePinDigit(n.toString())}
                    className="h-12 font-mono text-lg font-bold rounded-xl bg-pos-800 hover:bg-pos-750 active:bg-pos-700 active:translate-y-0.5 text-pos-100 border border-pos-700 shadow-keypad transition flex items-center justify-center"
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPin('')}
                  className="h-12 text-[11px] font-mono font-bold uppercase rounded-xl bg-pos-850 hover:bg-pos-800 active:translate-y-0.5 text-pos-400 hover:text-white border border-pos-700/60 shadow-keypad transition flex items-center justify-center"
                >
                  CLR
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handlePinDigit('0')}
                  className="h-12 font-mono text-lg font-bold rounded-xl bg-pos-800 hover:bg-pos-750 active:bg-pos-700 active:translate-y-0.5 text-pos-100 border border-pos-700 shadow-keypad transition flex items-center justify-center"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPin((p) => p.slice(0, -1))}
                  className="h-12 rounded-xl bg-pos-850 hover:bg-pos-800 active:translate-y-0.5 text-pos-400 hover:text-white border border-pos-700/60 shadow-keypad transition flex items-center justify-center"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* TAB 2: EMAIL / PASSWORD FOR MANAGERS */
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-pos-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-pos-950 border border-pos-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                    placeholder="admin@rms.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-pos-400 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-pos-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-pos-950 border border-pos-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-1.5 mt-2"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In as Manager'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Quick Staff Roster 1-Tap Login */}
          <div className="mt-5 pt-3.5 border-t border-pos-700/80">
            <span className="text-[10px] font-mono text-pos-400 uppercase tracking-wider block mb-2 text-center">
              Quick Roster Access
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleQuickFill('waiter@rms.com', 'waiter123', '3333')}
                className="p-2 rounded-lg bg-pos-850 hover:bg-pos-800 border border-pos-700 text-left transition flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-pos-100 text-[11px]">Rahul (Waiter)</div>
                  <div className="font-mono text-[9px] text-emerald-400">PIN: 3333</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('kitchen@rms.com', 'kitchen123', '4444')}
                className="p-2 rounded-lg bg-pos-850 hover:bg-pos-800 border border-pos-700 text-left transition flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-pos-100 text-[11px]">Vikram (Chef)</div>
                  <div className="font-mono text-[9px] text-amber-400">PIN: 4444</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('admin@rms.com', 'admin123', '1111')}
                className="p-2 rounded-lg bg-pos-850 hover:bg-pos-800 border border-pos-700 text-left transition flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-pos-100 text-[11px]">Rajesh (Admin)</div>
                  <div className="font-mono text-[9px] text-purple-400">PIN: 1111</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('manager@rms.com', 'manager123', '2222')}
                className="p-2 rounded-lg bg-pos-850 hover:bg-pos-800 border border-pos-700 text-left transition flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-pos-100 text-[11px]">Priya (Manager)</div>
                  <div className="font-mono text-[9px] text-blue-400">PIN: 2222</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
