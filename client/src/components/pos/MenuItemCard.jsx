import React from 'react';
import { Plus, AlertCircle } from 'lucide-react';

const MenuItemCard = ({ item, onSelect }) => {
  const getDietaryBadge = (type) => {
    switch (type) {
      case 'Veg':
        return (
          <span className="w-3.5 h-3.5 rounded border border-emerald-500 flex items-center justify-center p-0.5 bg-pos-950/90" title="Vegetarian">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          </span>
        );
      case 'Non-Veg':
        return (
          <span className="w-3.5 h-3.5 rounded border border-rose-500 flex items-center justify-center p-0.5 bg-pos-950/90" title="Non-Vegetarian">
            <span className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-rose-500"></span>
          </span>
        );
      case 'Vegan':
        return (
          <span className="w-3.5 h-3.5 rounded border border-teal-500 flex items-center justify-center text-[7px] font-mono font-bold text-teal-400 bg-pos-950/90" title="Vegan">
            V
          </span>
        );
      default:
        return (
          <span className="w-3.5 h-3.5 rounded border border-amber-500 flex items-center justify-center text-[7px] font-mono font-bold text-amber-400 bg-pos-950/90" title="Gluten-Free / Jain">
            GF
          </span>
        );
    }
  };

  const isOutOfStock = !item.isAvailable;

  return (
    <div
      onClick={() => !isOutOfStock && onSelect(item)}
      className={`relative flex flex-col justify-between p-2.5 rounded-xl border transition select-none overflow-hidden ${
        isOutOfStock
          ? 'bg-pos-900/60 border-pos-800 opacity-55 cursor-not-allowed'
          : 'bg-pos-850 hover:bg-pos-800 border-pos-700 hover:border-pos-600 shadow-pos cursor-pointer active:translate-y-0.5'
      }`}
    >
      {/* Top: Image & Dietary indicator */}
      <div className="relative w-full h-24 rounded-lg overflow-hidden bg-pos-900 mb-2">
        <img
          src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'}
          alt={item.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-1.5 left-1.5">
          {getDietaryBadge(item.dietaryType)}
        </div>

        {/* Out of Stock (86'd) Status */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-pos-950/90 flex flex-col items-center justify-center text-center p-2">
            <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800">
              86 • OUT OF STOCK
            </span>
          </div>
        )}

        {/* Prep Time Tag */}
        <div className="absolute bottom-1 right-1 bg-pos-950/90 px-1.5 py-0.2 rounded text-[9px] text-pos-400 font-mono">
          {item.prepTimeMinutes || 15}m
        </div>
      </div>

      {/* Middle: Name & Description */}
      <div className="flex-1">
        <h4 className="text-xs font-semibold text-pos-100 line-clamp-1 leading-snug">
          {item.name}
        </h4>
        <p className="text-[10px] text-pos-400 line-clamp-1 mt-0.5">
          {item.description || 'Specialty dish'}
        </p>
      </div>

      {/* Bottom: Price & Quick Add Button */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-pos-700/60">
        <div className="font-mono">
          <span className="text-xs font-bold text-pos-100">₹{item.price}</span>
        </div>

        {!isOutOfStock && (
          <button
            type="button"
            title="Add item"
            className="w-6 h-6 rounded-md bg-pos-800 hover:bg-brand-500 text-pos-300 hover:text-white border border-pos-700 hover:border-brand-500 flex items-center justify-center transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MenuItemCard;
