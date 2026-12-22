import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import api from '../../api/axiosInstance';

const MenuItemFormModal = ({ item, categories = [], inventory = [], isOpen, onClose, onRefresh }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [dietaryType, setDietaryType] = useState('Veg');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState(15);
  const [recipe, setRecipe] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setName(item.name || '');
      setCategory(item.category?._id || item.category || '');
      setPrice(item.price || '');
      setDescription(item.description || '');
      setImageUrl(item.imageUrl || '');
      setDietaryType(item.dietaryType || 'Veg');
      setPrepTimeMinutes(item.prepTimeMinutes || 15);
      setRecipe(
        item.recipe?.map((r) => ({
          inventoryItem: r.inventoryItem?._id || r.inventoryItem,
          quantityRequired: r.quantityRequired,
        })) || []
      );
    } else {
      setName('');
      setCategory(categories[0]?._id || '');
      setPrice('');
      setDescription('');
      setImageUrl('');
      setDietaryType('Veg');
      setPrepTimeMinutes(15);
      setRecipe([]);
    }
  }, [item, categories, isOpen]);

  if (!isOpen) return null;

  const handleAddIngredient = () => {
    if (inventory.length > 0) {
      setRecipe([...recipe, { inventoryItem: inventory[0]._id, quantityRequired: 0.1 }]);
    }
  };

  const handleRemoveIngredient = (index) => {
    setRecipe(recipe.filter((_, i) => i !== index));
  };

  const handleRecipeChange = (index, field, value) => {
    const updated = [...recipe];
    updated[index][field] = value;
    setRecipe(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name,
        category,
        price: Number(price),
        description,
        imageUrl,
        dietaryType,
        prepTimeMinutes: Number(prepTimeMinutes),
        recipe: recipe.map((r) => ({
          inventoryItem: r.inventoryItem,
          quantityRequired: Number(r.quantityRequired),
        })),
      };

      if (item) {
        await api.put(`/menu/${item._id}`, payload);
      } else {
        await api.post('/menu', payload);
      }

      onRefresh();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving menu item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 select-none">
      <div className="bg-pos-900 border border-pos-700 rounded-2xl w-full max-w-lg p-5 shadow-pos-lg relative max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-2.5 border-b border-pos-700 flex-shrink-0">
          <h3 className="font-mono font-bold text-sm text-pos-100 uppercase tracking-wide">
            {item ? `Edit Dish: ${item.name}` : 'New Menu Dish'}
          </h3>
          <button onClick={onClose} className="text-pos-400 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2 rounded-lg my-2.5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="overflow-y-auto space-y-3 py-2.5 flex-1 pr-1 font-mono">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Dish Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Paneer Tikka"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500 font-sans"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Price (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="250"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Dietary</label>
              <select
                value={dietaryType}
                onChange={(e) => setDietaryType(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              >
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Vegan">Vegan</option>
                <option value="Jain/Gluten-Free">Jain/GF</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase text-pos-400 mb-1">Prep Time (M)</label>
              <input
                type="number"
                min="1"
                required
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(e.target.value)}
                className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase text-pos-400 mb-1">Image URL</label>
            <input
              type="url"
              placeholder="https://..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-brand-500 font-sans"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase text-pos-400 mb-1">Description</label>
            <textarea
              rows="2"
              placeholder="Freshly charred cottage cheese in tandoori spices..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-pos-950 border border-pos-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-brand-500 resize-none font-sans"
            />
          </div>

          {/* Recipe Ingredients */}
          <div className="pt-2 border-t border-pos-750">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase text-pos-400 font-bold">
                Auto-Deduct Recipe Ingredients
              </span>
              <button
                type="button"
                onClick={handleAddIngredient}
                className="flex items-center space-x-1 px-2 py-0.5 rounded bg-pos-800 hover:bg-pos-750 text-brand-400 text-[10px] border border-pos-700"
              >
                <Plus className="w-3 h-3" />
                <span>Add Ingredient</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {recipe.map((r, idx) => (
                <div key={idx} className="flex items-center space-x-2 bg-pos-950 p-1.5 rounded-lg border border-pos-750">
                  <select
                    value={r.inventoryItem}
                    onChange={(e) => handleRecipeChange(idx, 'inventoryItem', e.target.value)}
                    className="flex-1 bg-pos-900 border border-pos-700 rounded px-2 py-1 text-xs text-white"
                  >
                    {inventory.map((inv) => (
                      <option key={inv._id} value={inv._id}>
                        {inv.name} ({inv.unit})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    placeholder="Qty"
                    value={r.quantityRequired}
                    onChange={(e) => handleRecipeChange(idx, 'quantityRequired', e.target.value)}
                    className="w-16 bg-pos-900 border border-pos-700 rounded px-2 py-1 text-xs text-white"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveIngredient(idx)}
                    className="text-pos-500 hover:text-rose-400 p-0.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 active:translate-y-0.5 text-white font-bold text-xs shadow-sm transition"
            >
              {loading ? 'Saving...' : item ? 'Update Item' : 'Create Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MenuItemFormModal;
