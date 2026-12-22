import React, { useState, useEffect } from 'react';
import MenuItemFormModal from '../components/menu/MenuItemFormModal';
import { useSocket } from '../context/SocketContext';
import api from '../api/axiosInstance';
import { UtensilsCrossed, Plus, Search, Edit3, Trash2 } from 'lucide-react';

const MenuManagementPage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal
  const [editingItem, setEditingItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { socket } = useSocket();

  const loadData = async () => {
    try {
      setLoading(true);
      const [menuRes, catRes, invRes] = await Promise.all([
        api.get('/menu'),
        api.get('/categories'),
        api.get('/inventory'),
      ]);

      if (menuRes.data.success) setMenuItems(menuRes.data.items);
      if (catRes.data.success) setCategories(catRes.data.categories);
      if (invRes.data.success) setInventory(invRes.data.items);
    } catch (err) {
      console.error('Error loading menu management data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleAvailability = async (item) => {
    try {
      const res = await api.patch(`/menu/${item._id}/toggle-availability`);
      if (res.data.success) {
        setMenuItems((prev) =>
          prev.map((i) =>
            i._id === item._id ? { ...i, isAvailable: res.data.isAvailable } : i
          )
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating availability');
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      const res = await api.delete(`/menu/${itemId}`);
      if (res.data.success) {
        setMenuItems((prev) => prev.filter((i) => i._id !== itemId));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting dish');
    }
  };

  const filteredItems = menuItems.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden p-4 bg-pos-950 select-none">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-pos-700/80 flex-shrink-0">
        <div>
          <h2 className="text-base font-bold text-pos-100 tracking-tight uppercase">Menu Catalog & Recipe Matrix</h2>
          <p className="text-[11px] text-pos-400 mt-0.5">Manage dishes, pricing, inventory linkage & live 86 toggle</p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="relative w-48">
            <Search className="w-3.5 h-3.5 text-pos-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Filter items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-pos-900 border border-pos-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500 font-mono"
            />
          </div>

          <button
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Dish</span>
          </button>
        </div>
      </div>

      {/* 2. Menu Table */}
      <div className="flex-1 overflow-y-auto mt-3 rounded-xl border border-pos-700 bg-pos-900 shadow-pos">
        <table className="w-full text-left text-xs text-pos-200">
          <thead className="bg-pos-950 text-pos-400 uppercase text-[10px] font-mono font-bold border-b border-pos-700 tracking-wider">
            <tr>
              <th className="py-2.5 px-3.5">Dish</th>
              <th className="py-2.5 px-3.5">Category</th>
              <th className="py-2.5 px-3.5">Price</th>
              <th className="py-2.5 px-3.5">Dietary</th>
              <th className="py-2.5 px-3.5">Recipe Matrix</th>
              <th className="py-2.5 px-3.5 text-center">Live Availability</th>
              <th className="py-2.5 px-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pos-750">
            {filteredItems.map((item) => (
              <tr key={item._id} className="hover:bg-pos-850 transition">
                <td className="py-2.5 px-3.5 font-semibold text-pos-100 flex items-center space-x-2.5">
                  <img
                    src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'}
                    alt={item.name}
                    className="w-8 h-8 rounded-lg object-cover bg-pos-800 border border-pos-700"
                  />
                  <div>
                    <div className="text-xs">{item.name}</div>
                    <div className="text-[10px] text-pos-400 font-mono">{item.prepTimeMinutes}m prep</div>
                  </div>
                </td>
                <td className="py-2.5 px-3.5 font-mono text-pos-300">{item.category?.name || 'Mains'}</td>
                <td className="py-2.5 px-3.5 font-mono font-bold text-pos-100">₹{item.price}</td>
                <td className="py-2.5 px-3.5">
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold border ${
                      item.dietaryType === 'Veg'
                        ? 'bg-emerald-950/70 text-emerald-400 border-emerald-800'
                        : item.dietaryType === 'Non-Veg'
                        ? 'bg-rose-950/70 text-rose-400 border-rose-800'
                        : 'bg-teal-950/70 text-teal-400 border-teal-800'
                    }`}
                  >
                    {item.dietaryType}
                  </span>
                </td>
                <td className="py-2.5 px-3.5 text-[11px] font-mono text-pos-400">
                  {item.recipe && item.recipe.length > 0 ? (
                    <span>{item.recipe.length} ingredients</span>
                  ) : (
                    <span className="text-pos-500 italic">None</span>
                  )}
                </td>
                <td className="py-2.5 px-3.5 text-center">
                  <button
                    onClick={() => handleToggleAvailability(item)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold transition border ${
                      item.isAvailable
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700 hover:bg-emerald-900'
                        : 'bg-rose-950/80 text-rose-300 border-rose-700 hover:bg-rose-900'
                    }`}
                  >
                    {item.isAvailable ? 'ACTIVE' : '86 OUT'}
                  </button>
                </td>
                <td className="py-2.5 px-3.5 text-right space-x-1.5">
                  <button
                    onClick={() => {
                      setEditingItem(item);
                      setIsModalOpen(true);
                    }}
                    className="p-1 text-pos-400 hover:text-white rounded hover:bg-pos-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1 text-pos-400 hover:text-rose-400 rounded hover:bg-pos-800"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Menu Item Form Modal */}
      <MenuItemFormModal
        item={editingItem}
        categories={categories}
        inventory={inventory}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRefresh={loadData}
      />
    </div>
  );
};

export default MenuManagementPage;
