import React from 'react';
import { CATEGORIES } from '../../types';
import { useApp } from '../../context/AppContext';

export const CategoryChipsRow: React.FC = () => {
  const { selectedCategory, setSelectedCategory } = useApp();

  return (
    <div className="w-full overflow-x-auto scrollbar-none py-2 px-4 md:px-8">
      <div className="flex items-center gap-2.5 min-w-max max-w-5xl mx-auto">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory.toLowerCase() === category.toLowerCase();

          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-semibold transition-all duration-200 active:scale-95 ${
                isSelected
                  ? 'bg-royal-blue text-white shadow-sm shadow-royal-blue/25 font-bold scale-[1.02]'
                  : 'bg-white text-text-secondary hover:text-text-primary hover:bg-slate-50 border border-border-subtle/70'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
};
