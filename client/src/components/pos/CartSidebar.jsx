import React, { useState } from 'react';
import {
  Trash2,
  Plus,
  Minus,
  Receipt,
  UtensilsCrossed,
  Tag,
  Split,
  Send,
} from 'lucide-react';

const CartSidebar = ({
  orderMode,
  onOrderModeChange,
  tables = [],
  selectedTableId,
  onTableChange,
  cartItems = [],
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  discount,
  onDiscountChange,
  onSendToKitchen,
  onOpenSplitBill,
  onCheckout,
  isSubmitting,
}) => {
  const [showDiscountInput, setShowDiscountInput] = useState(false);

  // Compute Subtotal
  const subtotal = cartItems.reduce((sum, it) => {
    const itemTotal = Number(it.price) * Number(it.quantity);
    const addOnsTotal = (it.selectedAddOns || []).reduce(
      (addOnAcc, a) => addOnAcc + Number(a.price) * Number(it.quantity),
      0
    );
    return sum + itemTotal + addOnsTotal;
  }, 0);

  // Compute Discount
  let discountAmount = 0;
  if (discount.type === 'percentage') {
    discountAmount = (subtotal * Math.min(Number(discount.value) || 0, 100)) / 100;
  } else if (discount.type === 'flat') {
    discountAmount = Math.min(Number(discount.value) || 0, subtotal);
  }

  const taxableAmount = Math.max(subtotal - discountAmount, 0);
  const cgst = Number(((taxableAmount * 2.5) / 100).toFixed(2));
  const sgst = Number(((taxableAmount * 2.5) / 100).toFixed(2));
  const totalTax = Number((cgst + sgst).toFixed(2));
  const grandTotal = Math.round((taxableAmount + totalTax) * 100) / 100;

  return (
    <div className="w-full md:w-80 lg:w-96 xl:w-[400px] bg-pos-900 border-l border-pos-700/80 flex flex-col h-full flex-shrink-0 select-none">
      {/* 1. Order Mode & Table Header */}
      <div className="p-3.5 border-b border-pos-700/80 space-y-2.5 flex-shrink-0">
        {/* Mode Selector */}
        <div className="grid grid-cols-3 gap-1 bg-pos-950 p-1 rounded-xl border border-pos-700">
          {['Dine-In', 'Takeaway', 'Delivery'].map((mode) => (
            <button
              key={mode}
              onClick={() => onOrderModeChange(mode)}
              className={`py-1.5 text-xs font-semibold rounded-lg transition active:translate-y-0.5 ${
                orderMode === mode
                  ? 'bg-pos-800 text-pos-100 border border-pos-600/80 shadow-sm'
                  : 'text-pos-400 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Dine-In Table Picker */}
        {orderMode === 'Dine-In' && (
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-pos-400 mb-1">
              Floor Table
            </label>
            <select
              value={selectedTableId || ''}
              onChange={(e) => onTableChange(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs font-mono font-semibold text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">-- Choose Floor Table --</option>
              {tables.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.tableNumber} ({t.section}) - [{t.status}] - {t.capacity}p
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 2. Order Ticket Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {cartItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-pos-500">
            <UtensilsCrossed className="w-10 h-10 stroke-[1.5] mb-2 text-pos-600" />
            <h5 className="text-xs font-bold font-mono uppercase text-pos-400">Order Ticket Empty</h5>
            <p className="text-[11px] text-pos-500 mt-0.5 max-w-[180px]">
              Tap menu items to build live ticket.
            </p>
          </div>
        ) : (
          cartItems.map((item, idx) => {
            const addOnsSum = (item.selectedAddOns || []).reduce((s, a) => s + Number(a.price), 0);
            const linePrice = (Number(item.price) + addOnsSum) * Number(item.quantity);

            return (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-pos-850 border border-pos-700 flex flex-col space-y-1.5 shadow-sm"
              >
                {/* Top: Name, Unit Price & Delete */}
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-1.5">
                    <h5 className="text-xs font-semibold text-pos-100 leading-tight">{item.name}</h5>
                    <div className="text-[10px] font-mono text-pos-400 mt-0.5">
                      ₹{item.price} each
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveItem(idx)}
                    className="text-pos-500 hover:text-rose-400 p-0.5 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Modifiers tags */}
                {(item.spiceLevel || item.selectedAddOns?.length > 0 || item.kitchenNotes) && (
                  <div className="text-[10px] space-y-0.5">
                    {item.spiceLevel && (
                      <span className="inline-block bg-pos-800 text-pos-300 px-1.5 py-0.2 rounded mr-1 font-mono">
                        🌶️ {item.spiceLevel}
                      </span>
                    )}
                    {item.selectedAddOns?.map((a, aIdx) => (
                      <span
                        key={aIdx}
                        className="inline-block bg-amber-950/60 text-amber-300 border border-amber-800 px-1.5 py-0.2 rounded mr-1 font-mono"
                      >
                        +{a.name} (₹{a.price})
                      </span>
                    ))}
                    {item.kitchenNotes && (
                      <div className="text-sky-300 bg-sky-950/40 border border-sky-800/60 px-1.5 py-0.5 rounded mt-0.5 text-[10px] italic">
                        "{item.kitchenNotes}"
                      </div>
                    )}
                  </div>
                )}

                {/* Quantity Controls & Line Total */}
                <div className="flex items-center justify-between pt-1 border-t border-pos-750">
                  <div className="flex items-center space-x-1.5 bg-pos-900 px-1.5 py-0.5 rounded border border-pos-700">
                    <button
                      onClick={() => onUpdateQuantity(idx, -1)}
                      className="w-4 h-4 flex items-center justify-center text-pos-400 hover:text-white"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-mono font-bold text-pos-100 min-w-[14px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => onUpdateQuantity(idx, 1)}
                      className="w-4 h-4 flex items-center justify-center text-pos-400 hover:text-white"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-xs font-mono font-bold text-pos-100">₹{linePrice}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. Discount & Financial Breakdown */}
      <div className="p-3 bg-pos-900 border-t border-pos-700/80 space-y-2 flex-shrink-0">
        {/* Discount & Split triggers */}
        <div className="flex items-center justify-between text-xs font-mono">
          <button
            onClick={() => setShowDiscountInput(!showDiscountInput)}
            className="flex items-center space-x-1 text-brand-400 hover:text-brand-300 text-[11px]"
          >
            <Tag className="w-3 h-3" />
            <span>Discount {discount.value > 0 ? `(${discount.value}%)` : ''}</span>
          </button>

          {cartItems.length > 0 && (
            <button
              onClick={onOpenSplitBill}
              className="flex items-center space-x-1 text-purple-400 hover:text-purple-300 text-[11px]"
            >
              <Split className="w-3 h-3" />
              <span>Split</span>
            </button>
          )}
        </div>

        {showDiscountInput && (
          <div className="grid grid-cols-4 gap-1 pt-0.5">
            {[0, 5, 10, 15].map((pct) => (
              <button
                key={pct}
                onClick={() => onDiscountChange({ type: 'percentage', value: pct })}
                className={`py-1 text-[11px] font-mono font-bold rounded border transition ${
                  discount.value === pct
                    ? 'bg-brand-500 text-white border-brand-400'
                    : 'bg-pos-800 text-pos-300 border-pos-700'
                }`}
              >
                {pct === 0 ? 'None' : `${pct}%`}
              </button>
            ))}
          </div>
        )}

        {/* Financial Lines */}
        <div className="space-y-1 text-[11px] font-mono text-pos-400 pt-1.5 border-t border-pos-750">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-pos-200">₹{subtotal.toFixed(2)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({discount.value}%)</span>
              <span>-₹{discountAmount.toFixed(2)}</span>
            </div>
          )}

          <div className="flex justify-between">
            <span>CGST (2.5%)</span>
            <span className="text-pos-300">₹{cgst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>SGST (2.5%)</span>
            <span className="text-pos-300">₹{sgst.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center text-xs font-bold text-pos-100 pt-1.5 border-t border-pos-700">
            <span className="uppercase tracking-wider">Total</span>
            <span className="text-sm font-extrabold text-pos-100">₹{grandTotal}</span>
          </div>
        </div>

        {/* POS Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1.5">
          {/* Send to Kitchen */}
          <button
            onClick={onSendToKitchen}
            disabled={cartItems.length === 0 || isSubmitting}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-2 rounded-lg bg-amber-600 hover:bg-amber-500 active:translate-y-0.5 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition"
          >
            <Send className="w-3.5 h-3.5" />
            <span>To Kitchen</span>
          </button>

          {/* Settle & Checkout */}
          <button
            onClick={onCheckout}
            disabled={cartItems.length === 0 || isSubmitting}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-2 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 disabled:opacity-40 text-white font-bold text-xs shadow-sm transition"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Checkout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;
