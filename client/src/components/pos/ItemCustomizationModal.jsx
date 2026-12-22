import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Flame, MessageSquare, Check, Sparkles } from 'lucide-react';

const ItemCustomizationModal = ({ item, isOpen, onClose, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedSpice, setSelectedSpice] = useState('Medium');
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [kitchenNotes, setKitchenNotes] = useState('');

  useEffect(() => {
    if (item) {
      setQuantity(1);
      setSelectedSpice(item.customizationOptions?.spiceLevels?.[0] || 'Medium');
      setSelectedAddOns([]);
      setKitchenNotes('');
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleToggleAddOn = (addOn) => {
    if (selectedAddOns.some((a) => a.name === addOn.name)) {
      setSelectedAddOns(selectedAddOns.filter((a) => a.name !== addOn.name));
    } else {
      setSelectedAddOns([...selectedAddOns, addOn]);
    }
  };

  const addOnsTotal = selectedAddOns.reduce((sum, a) => sum + Number(a.price), 0);
  const itemUnitPrice = Number(item.price) + addOnsTotal;
  const lineTotal = itemUnitPrice * quantity;

  const handleConfirm = () => {
    onAddToCart({
      menuItem: item._id,
      name: item.name,
      price: item.price,
      quantity,
      spiceLevel: selectedSpice,
      selectedAddOns,
      kitchenNotes,
      dietaryType: item.dietaryType,
      unitPriceWithAddOns: itemUnitPrice,
      totalPrice: lineTotal,
    });
    onClose();
  };

  const spiceLevels = item.customizationOptions?.spiceLevels || ['Mild', 'Medium', 'Spicy'];
  const availableAddOns = item.customizationOptions?.addOns || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-5 shadow-pos-lg relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-pos-700 flex-shrink-0">
          <div>
            <h3 className="font-semibold text-sm text-pos-100">{item.name}</h3>
            <p className="text-xs font-mono text-pos-400 mt-0.5">Base: ₹{item.price}</p>
          </div>
          <button
            onClick={onClose}
            className="text-pos-400 hover:text-white p-1 rounded-lg hover:bg-pos-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options */}
        <div className="overflow-y-auto space-y-3.5 py-3 flex-1 pr-1">
          {/* Spice Level */}
          <div>
            <label className="flex items-center space-x-1.5 text-[11px] font-mono uppercase tracking-wider text-pos-400 mb-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Spice Level</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {spiceLevels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedSpice(lvl)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition active:translate-y-0.5 ${
                    selectedSpice === lvl
                      ? 'bg-pos-800 text-pos-100 border-brand-500 shadow-sm'
                      : 'bg-pos-950 text-pos-400 border-pos-700 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Add-ons */}
          {availableAddOns.length > 0 && (
            <div>
              <label className="flex items-center space-x-1.5 text-[11px] font-mono uppercase tracking-wider text-pos-400 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Add-Ons</span>
              </label>
              <div className="space-y-1.5">
                {availableAddOns.map((addOn) => {
                  const isChecked = selectedAddOns.some((a) => a.name === addOn.name);
                  return (
                    <div
                      key={addOn.name}
                      onClick={() => handleToggleAddOn(addOn)}
                      className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer transition ${
                        isChecked
                          ? 'bg-pos-800 border-brand-500/80 text-white'
                          : 'bg-pos-950 border-pos-700 text-pos-400 hover:text-pos-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <div
                          className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                            isChecked ? 'bg-brand-500 border-brand-500 text-white' : 'border-pos-600'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs">{addOn.name}</span>
                      </div>
                      <span className="text-xs font-mono font-semibold text-pos-200">+₹{addOn.price}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Kitchen Instructions */}
          <div>
            <label className="flex items-center space-x-1.5 text-[11px] font-mono uppercase tracking-wider text-pos-400 mb-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
              <span>Kitchen Note</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Less oil, extra crispy"
              value={kitchenNotes}
              onChange={(e) => setKitchenNotes(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Footer: Stepper & Confirm */}
        <div className="pt-3 border-t border-pos-700 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-1 bg-pos-950 p-1 rounded-lg border border-pos-700">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-6 h-6 rounded bg-pos-850 hover:bg-pos-800 text-white flex items-center justify-center"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-6 text-center font-mono font-bold text-xs text-white">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-6 h-6 rounded bg-pos-850 hover:bg-pos-800 text-white flex items-center justify-center"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={handleConfirm}
            className="flex-1 ml-2.5 py-2 px-3 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition flex items-center justify-between font-mono"
          >
            <span>Add to Ticket</span>
            <span>₹{lineTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemCustomizationModal;
