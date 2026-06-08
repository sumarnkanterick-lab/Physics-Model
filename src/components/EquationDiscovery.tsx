import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Plus, Filter, X } from 'lucide-react';
import { PhysicsEquation } from '../types';

interface EquationDiscoveryProps {
  isOpen: boolean;
  onClose: () => void;
  library: PhysicsEquation[];
  onAdd: (eq: PhysicsEquation) => void;
}

export default function EquationDiscovery({ isOpen, onClose, library, onAdd }: EquationDiscoveryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Derive unique categories from the library
  const categories = useMemo(() => {
    const cats = new Set(library.map(eq => eq.category));
    return ['All', ...Array.from(cats)];
  }, [library]);

  const filteredLibrary = useMemo(() => {
    return library.filter(eq => {
      const matchSearch = eq.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          eq.originalFormula.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'All' || eq.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [library, searchQuery, selectedCategory]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 shadow-2xl shadow-black rounded-3xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-slate-100">Equation Discovery Library</h2>
                <p className="text-xs text-slate-400 mt-1">Browse and add pre-defined physics relations to your active catalog.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 border-b border-slate-800 bg-slate-950/50 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search symmetries or formulas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500/50 transition-colors"
                />
              </div>
              
              <div className="relative min-w-[200px]">
                <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full appearance-none bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500/50 transition-colors"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {filteredLibrary.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-500 text-sm">No equations found matching your criteria.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredLibrary.map((eq) => (
                    <div key={eq.id} className="bg-slate-800/50 border border-slate-700/50 hover:border-teal-500/30 rounded-2xl p-5 transition-all group flex flex-col h-full">
                      <div className="flex justify-between items-start mb-2">
                        <span className="px-2 py-0.5 bg-slate-900 text-slate-400 text-[10px] font-mono rounded uppercase tracking-wider">
                          {eq.category}
                        </span>
                        <div className="font-mono text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded text-xs select-all">
                          {eq.originalFormula}
                        </div>
                      </div>
                      
                      <h3 className="text-lg font-serif font-bold text-slate-200 mb-2 leading-tight">
                        {eq.title}
                      </h3>
                      
                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <div className="flex gap-1">
                          {eq.variables.map(v => (
                            <span key={v.symbol} className="w-6 h-6 rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-mono text-slate-300 border border-slate-800" title={v.label}>
                              {v.symbol}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => {
                            onAdd(eq);
                            // Optional: onClose(); if we want to close after adding one
                          }}
                          className="flex items-center gap-1.5 bg-teal-500 text-slate-950 hover:bg-teal-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                          <Plus size={14} />
                          Add to Catalog
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
