import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  LayoutGrid,
  ShoppingBag,
  Flame,
  UtensilsCrossed,
  Package,
  BarChart3,
  LogOut,
  KeyRound,
  Shield,
  Activity,
} from 'lucide-react';

const Navbar = ({ onOpenPinPad }) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-950/70 text-purple-300 border-purple-800/60';
      case 'Manager':
        return 'bg-blue-950/70 text-blue-300 border-blue-800/60';
      case 'Kitchen':
        return 'bg-amber-950/70 text-amber-300 border-amber-800/60';
      case 'Waiter':
      default:
        return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/60';
    }
  };

  const navItems = [
    { name: 'Floor Plan', path: '/floor', icon: LayoutGrid, roles: ['Admin', 'Manager', 'Waiter'] },
    { name: 'POS Terminal', path: '/pos', icon: ShoppingBag, roles: ['Admin', 'Manager', 'Waiter'] },
    { name: 'Kitchen KDS', path: '/kds', icon: Flame, roles: ['Admin', 'Manager', 'Kitchen'] },
    { name: 'Menu Catalog', path: '/menu', icon: UtensilsCrossed, roles: ['Admin', 'Manager'] },
    { name: 'Inventory', path: '/inventory', icon: Package, roles: ['Admin', 'Manager'] },
    { name: 'Analytics', path: '/analytics', icon: BarChart3, roles: ['Admin', 'Manager'] },
  ];

  const accessibleItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : true
  );

  return (
    <header className="bg-pos-900 border-b border-pos-700/80 text-pos-100 flex-shrink-0 z-30 select-none">
      <div className="flex items-center justify-between px-3.5 py-2">
        {/* Brand & Terminal Station Indicator */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-pos-800 border border-pos-700 flex items-center justify-center text-brand-500 font-black text-sm shadow-inner">
              <Flame className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-xs uppercase tracking-wider text-pos-100">Royal Feast</span>
                <span className="text-[10px] font-mono font-bold px-1 py-0.2 rounded bg-pos-800 text-pos-400 border border-pos-700">
                  POS
                </span>
              </div>
              <div className="flex items-center space-x-1.5 text-[10px] font-mono text-pos-400">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isConnected ? 'bg-emerald-500' : 'bg-rose-500 animate-ping'
                  }`}
                />
                <span>{isConnected ? 'ONLINE • SYNCED' : 'OFFLINE'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs - Modern Segmented Hardware Bar */}
        <nav className="flex items-center space-x-1 bg-pos-950/70 p-1 rounded-xl border border-pos-700/80">
          {accessibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'bg-pos-800 text-pos-100 border border-pos-600/80 shadow-sm'
                      : 'text-pos-400 hover:text-pos-100 hover:bg-pos-850'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 stroke-[2]" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Staff Identity & Actions */}
        <div className="flex items-center space-x-2">
          {user && (
            <div className="flex items-center space-x-2 bg-pos-850 border border-pos-700 rounded-lg px-2.5 py-1">
              <div className="w-6 h-6 rounded-md bg-pos-800 border border-pos-700 flex items-center justify-center font-bold text-[11px] text-brand-400">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-md object-cover" />
                ) : (
                  user.name.charAt(0)
                )}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-semibold text-pos-100 leading-tight">{user.name}</div>
                <span className={`inline-block text-[9px] font-mono font-bold uppercase px-1 py-0.2 rounded border ${getRoleBadge(user.role)}`}>
                  {user.role}
                </span>
              </div>
            </div>
          )}

          {/* Quick PIN Pad Switch Staff */}
          <button
            onClick={onOpenPinPad}
            title="Fast Switch Staff (4-Digit PIN)"
            className="flex items-center space-x-1.5 bg-pos-800 hover:bg-pos-750 active:bg-pos-700 text-pos-300 hover:text-pos-100 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-pos-700 shadow-sm transition"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline font-mono text-[11px]">SWITCH</span>
          </button>

          {/* Sign Out */}
          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 text-pos-400 hover:text-rose-400 hover:bg-pos-800 rounded-lg transition border border-transparent hover:border-pos-700"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
