import React from 'react';
import { Search, Utensils, Flame, Wheat, Cake, Coffee, Sparkles } from 'lucide-react';

const iconMap = {
  Utensils,
  Flame,
  Wheat,
  Cake,
  Coffee,
};

const CategoryBar = ({
  categories = [],
  selectedCategory,
  onSelectCategory,
  selectedDietary,
  onSelectDietary,
  searchQuery,
  onSearchChange,
}) => {
  const dietaryOptions = [
    { label: 'All', id: 'All' },
    { label: 'Veg', id: 'Veg', color: 'emerald' },
    { label: 'Non-Veg', id: 'Non-Veg', color: 'rose' },
    { label: 'Vegan', id: 'Vegan', color: 'teal' },
    { label: 'Jain/GF', id: 'Jain/Gluten-Free', color: 'amber' },
  ];

  return (
    <div className="space-y-2.5 flex-shrink-0 select-none">
      {/* Search Bar + Dietary Filter Row */}
      <div className="flex flex-col sm:flex-row gap-2 items-center justify-between">
        {/* Instant Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-pos-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-pos-900 border border-pos-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-pos-400 focus:outline-none focus:border-brand-500 transition"
          />
        </div>

        {/* Dietary Filters */}
        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {dietaryOptions.map((diet) => {
            const isSelected = selectedDietary === diet.id;
            return (
              <button
                key={diet.id}
                onClick={() => onSelectDietary(diet.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold border transition whitespace-nowrap active:translate-y-0.5 ${
                  isSelected
                    ? 'bg-pos-800 text-pos-100 border-pos-600 shadow-sm'
                    : 'bg-pos-900 text-pos-400 hover:text-white border-pos-700'
                }`}
              >
                {diet.id === 'Veg' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />}
                {diet.id === 'Non-Veg' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />}
                {diet.id === 'Vegan' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-teal-500 mr-1.5" />}
                {diet.id === 'Jain/Gluten-Free' && <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" />}
                <span>{diet.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 pt-0.5">
        <div className="flex items-center space-x-1 bg-pos-900/90 p-1 rounded-lg border border-pos-700">
          <button
            onClick={() => onSelectCategory('All')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition whitespace-nowrap active:translate-y-0.5 ${
              selectedCategory === 'All'
                ? 'bg-pos-800 text-pos-100 border border-pos-600 shadow-sm'
                : 'text-pos-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>All Items</span>
          </button>

          {categories.map((cat) => {
            const Icon = iconMap[cat.icon] || Utensils;
            const isSelected = selectedCategory === cat._id;
            return (
              <button
                key={cat._id}
                onClick={() => onSelectCategory(cat._id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition whitespace-nowrap active:translate-y-0.5 ${
                  isSelected
                    ? 'bg-pos-800 text-pos-100 border border-pos-600 shadow-sm'
                    : 'text-pos-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-pos-400" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryBar;
