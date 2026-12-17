import React from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SearchBar: React.FC = () => {
  const { searchQuery, setSearchQuery } = useApp();

  return (
    <div className="w-full px-4 md:px-8 max-w-5xl mx-auto my-2">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-royal-blue absolute left-4 pointer-events-none" />

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari material, merk, peruntukan..."
          className="w-full pl-11 pr-10 py-3 bg-white text-sm text-text-primary placeholder:text-text-tertiary rounded-2xl border border-border-subtle focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all shadow-sm"
        />

        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 p-1 rounded-full text-text-secondary hover:text-text-primary hover:bg-slate-100 transition-colors"
            title="Hapus pencarian"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
