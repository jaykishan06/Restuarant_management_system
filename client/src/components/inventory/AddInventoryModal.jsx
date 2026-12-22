import React, { useState } from 'react';
import { X, Package } from 'lucide-react';
import api from '../../api/axiosInstance';

const AddInventoryModal = ({ isOpen, onClose, onRefresh }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Produce');
  const [unit, setUnit] = useState('kg');
  const [currentStock, setCurrentStock] = useState('');
  const [minThreshold, setMinThreshold] = useState('');
  const [costPerUnit, setCostPerUnit] = useState('');
  const [supplier, setSupplier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await api.post('/inventory', {
        name,
        category,
        unit,
        currentStock: Number(currentStock),
        minThreshold: Number(minThreshold),
        costPerUnit: Number(costPerUnit),
        supplier,
      });

      onRefresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating inventory item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-sm p-5 shadow-pos-lg relative">
        <div className="flex items-center justify-between pb-2.5 border-b border-pos-700">
          <h3 className="font-mono font-bold text-base text-pos-100 uppercase tracking-wide flex items-center space-x-2">
            <Package className="w-4 h-4 text-brand-400" />
            <span>Add Stock Item</span>
          </h3>
          <button onClick={onClose} className="text-pos-400 hover:text-white p-1 rounded-lg hover:bg-pos-800 transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg my-2.5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 mt-3 font-mono">
          <div>
            <label className="block text-[10px] uppercase text-pos-400 mb-1">Item Description</label>
            <input
              type="text"
              required
              placeholder="e.g. Saffron Strands, Butter"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500 font-sans"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {['Dairy', 'Meat', 'Grains', 'Produce', 'Beverage Stock', 'Spices & Condiments', 'Bakery', 'Packaging'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {['kg', 'g', 'ltr', 'ml', 'pcs', 'pack'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Stock</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Threshold</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={minThreshold}
                onChange={(e) => setMinThreshold(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Cost/Unit</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase text-pos-400 mb-1">Supplier</label>
            <input
              type="text"
              placeholder="e.g. Metro Wholesale"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500 font-sans"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition mt-1"
          >
            {loading ? 'Creating...' : 'Add Stock Item'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddInventoryModal;
