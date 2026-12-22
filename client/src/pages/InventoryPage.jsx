import React, { useState, useEffect } from 'react';
import AddInventoryModal from '../components/inventory/AddInventoryModal';
import api from '../api/axiosInstance';
import { Package, AlertTriangle, Plus, RefreshCw } from 'lucide-react';

const InventoryPage = () => {
  const [inventory, setInventory] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inventory');
      if (res.data.success) {
        setInventory(res.data.items);
      }
    } catch (err) {
      console.error('Error fetching inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleQuickRestock = async (item) => {
    const qtyStr = prompt(`Enter restock quantity for ${item.name} (${item.unit}):`, '10');
    if (!qtyStr) return;

    const qty = parseFloat(qtyStr);
    if (isNaN(qty) || qty <= 0) {
      alert('Please enter a valid positive number');
      return;
    }

    try {
      const res = await api.patch(`/inventory/${item._id}/restock`, { quantityAdded: qty });
      if (res.data.success) {
        alert(res.data.message);
        fetchInventory();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error restocking item');
    }
  };

  const lowStockItems = inventory.filter((i) => i.currentStock <= i.minThreshold);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 bg-pos-950 select-none">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pos-700/80 flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-pos-100 tracking-tight uppercase">Raw Materials & Inventory</h2>
          <p className="text-[11px] text-pos-400 mt-0.5">Real-time stock ledger with auto recipe deductions</p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Stock Item</span>
          </button>
          <button
            onClick={fetchInventory}
            className="p-1.5 rounded-lg bg-pos-900 hover:bg-pos-800 text-pos-400 hover:text-white border border-pos-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="my-2.5 p-3 rounded-xl bg-amber-950/70 border border-amber-800/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div>
              <h4 className="text-xs font-mono font-bold text-amber-300 uppercase">
                Low Stock Warning: {lowStockItems.length} Ingredients Depleted
              </h4>
              <p className="text-[11px] font-mono text-amber-200/80 mt-0.5">
                {lowStockItems.map((i) => `${i.name} (${i.currentStock.toFixed(1)} ${i.unit})`).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Inventory Table */}
      <div className="flex-1 overflow-y-auto mt-2.5 rounded-xl border border-pos-700 bg-pos-900 shadow-pos">
        <table className="w-full text-left text-xs text-pos-200">
          <thead className="bg-pos-950 text-pos-400 uppercase text-[10px] font-mono font-bold border-b border-pos-700 tracking-wider">
            <tr>
              <th className="py-2.5 px-3.5">Ingredient Name</th>
              <th className="py-2.5 px-3.5">Category</th>
              <th className="py-2.5 px-3.5">Current Stock</th>
              <th className="py-2.5 px-3.5">Min Threshold</th>
              <th className="py-2.5 px-3.5">Cost / Unit</th>
              <th className="py-2.5 px-3.5">Supplier</th>
              <th className="py-2.5 px-3.5 text-center">Status</th>
              <th className="py-2.5 px-3.5 text-right">Quick Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pos-750 font-mono">
            {inventory.map((item) => {
              const isLow = item.currentStock <= item.minThreshold;
              return (
                <tr key={item._id} className="hover:bg-pos-850 transition">
                  <td className="py-2.5 px-3.5 font-bold text-pos-100 font-sans">{item.name}</td>
                  <td className="py-2.5 px-3.5 text-pos-400">{item.category}</td>
                  <td className="py-2.5 px-3.5 font-bold text-pos-100">
                    {item.currentStock.toFixed(2)}{' '}
                    <span className="text-[10px] text-pos-400 font-normal">{item.unit}</span>
                  </td>
                  <td className="py-2.5 px-3.5 text-pos-400">
                    {item.minThreshold} {item.unit}
                  </td>
                  <td className="py-2.5 px-3.5 text-pos-300">₹{item.costPerUnit}</td>
                  <td className="py-2.5 px-3.5 text-pos-400 font-sans">{item.supplier || 'Vendor'}</td>
                  <td className="py-2.5 px-3.5 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        isLow
                          ? 'bg-rose-950/80 text-rose-300 border-rose-800'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {isLow ? 'CRITICAL' : 'OPTIMAL'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-right">
                    <button
                      onClick={() => handleQuickRestock(item)}
                      className="px-2 py-0.5 rounded bg-pos-800 hover:bg-pos-750 text-pos-200 hover:text-white text-[11px] border border-pos-700 transition"
                    >
                      + Restock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AddInventoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onRefresh={fetchInventory}
      />
    </div>
  );
};

export default InventoryPage;
