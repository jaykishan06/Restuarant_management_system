import React from 'react';
import { X, Printer, CheckCircle } from 'lucide-react';

const ReceiptModal = ({ receipt, isOpen, onClose }) => {
  if (!isOpen || !receipt) return null;

  const { restaurant, order, footer } = receipt;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-4 shadow-pos-lg relative max-h-[95vh] flex flex-col">
        {/* Modal Top Actions */}
        <div className="flex items-center justify-between pb-2.5 border-b border-pos-700 flex-shrink-0">
          <div className="flex items-center space-x-1.5 text-emerald-400">
            <CheckCircle className="w-4 h-4" />
            <span className="font-mono font-bold text-xs uppercase tracking-wide">Payment Succeeded</span>
          </div>
          <button
            onClick={onClose}
            className="text-pos-400 hover:text-white p-1 rounded-lg hover:bg-pos-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 80mm Thermal Receipt Preview Box */}
        <div className="my-3 overflow-y-auto flex-1 bg-[#fdfdfd] text-[#1a1a1a] rounded-lg p-4 font-mono text-[11px] leading-tight border border-neutral-300 shadow-inner select-text">
          <div id="thermal-receipt">
            {/* Header */}
            <div className="text-center pb-2.5 border-b border-dashed border-neutral-400">
              <h2 className="text-xs font-black uppercase tracking-wider">{restaurant.name}</h2>
              <p className="text-[10px] text-neutral-600 mt-0.5">{restaurant.address}</p>
              <p className="text-[10px] text-neutral-600">Tel: {restaurant.phone}</p>
              <p className="text-[10px] font-bold mt-0.5">GSTIN: {restaurant.gstin}</p>
            </div>

            {/* Order Meta */}
            <div className="py-2 border-b border-dashed border-neutral-400 text-[10px] space-y-0.5">
              <div className="flex justify-between">
                <span>Order: #{order.orderNumber}</span>
                <span className="font-bold">{order.orderType}</span>
              </div>
              <div className="flex justify-between">
                <span>Table: {order.tableNumber}</span>
                <span>Staff: {order.waiterName}</span>
              </div>
              <div className="flex justify-between text-neutral-500">
                <span>{new Date(order.createdAt || Date.now()).toLocaleDateString()}</span>
                <span>{new Date(order.createdAt || Date.now()).toLocaleTimeString()}</span>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="py-2 border-b border-dashed border-neutral-400 space-y-1">
              <div className="flex justify-between font-bold border-b border-neutral-300 pb-1 text-[10px]">
                <span className="w-2/3">ITEM</span>
                <span className="w-1/6 text-center">QTY</span>
                <span className="w-1/6 text-right">AMT</span>
              </div>
              {order.items?.map((it, i) => (
                <div key={i} className="flex justify-between items-start text-[10.5px]">
                  <span className="w-2/3 leading-tight">{it.name}</span>
                  <span className="w-1/6 text-center">{it.quantity}</span>
                  <span className="w-1/6 text-right">₹{it.total || it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            {/* Totals & Tax Split */}
            <div className="py-2 border-b border-dashed border-neutral-400 space-y-1 text-[10.5px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>₹{order.subtotal?.toFixed(2)}</span>
              </div>
              {order.discount?.amount > 0 && (
                <div className="flex justify-between text-neutral-600">
                  <span>Discount:</span>
                  <span>-₹{order.discount.amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>CGST (2.5%):</span>
                <span>₹{order.taxes?.cgst?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>SGST (2.5%):</span>
                <span>₹{order.taxes?.sgst?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-neutral-400">
                <span>GRAND TOTAL:</span>
                <span>₹{order.grandTotal}</span>
              </div>
              <div className="flex justify-between text-[10px] text-neutral-600 pt-0.5">
                <span>Payment Mode:</span>
                <span className="font-bold uppercase">{order.payment?.method || 'Paid'}</span>
              </div>
            </div>

            {/* Receipt Footer */}
            <div className="text-center pt-2 text-[10px] text-neutral-600">
              <p className="italic">{footer}</p>
              <p className="text-[9px] mt-0.5 text-neutral-400 font-bold">*** TAX INVOICE ***</p>
            </div>
          </div>
        </div>

        {/* Print & Dismiss Actions */}
        <div className="flex items-center space-x-2 pt-1 flex-shrink-0">
          <button
            onClick={handlePrint}
            className="flex-1 py-2 px-3 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
          <button
            onClick={onClose}
            className="py-2 px-4 rounded-lg bg-pos-800 hover:bg-pos-750 text-pos-300 font-semibold text-xs border border-pos-700 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
