import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen } from 'lucide-react';
import { GLOSSARY_TERMS } from '../glossary';

interface GlossaryOverlayProps {
  term: string | null;
  onClose: () => void;
}

export default function GlossaryOverlay({ term, onClose }: GlossaryOverlayProps) {
  const content = term ? GLOSSARY_TERMS[term] : null;

  return (
    <AnimatePresence>
      {term && content && (
        <React.Fragment>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] z-[120]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-slate-900 border border-slate-700 shadow-2xl shadow-black rounded-2xl overflow-hidden z-[130]"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-4 border-b border-slate-800 bg-slate-800/30">
              <div className="flex gap-2.5">
                <div className="mt-0.5 bg-indigo-500/10 p-1.5 rounded-md border border-indigo-500/20 text-indigo-400">
                  <BookOpen size={16} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-slate-100 text-lg leading-tight">
                    {term}
                  </h3>
                  <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-semibold block mt-1">
                    {content.category}
                  </span>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="text-slate-500 hover:text-slate-300 transition-colors p-1"
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5">
              <p className="text-sm text-slate-300 leading-relaxed font-sans">
                {content.definition}
              </p>
            </div>
            
            {/* Footer */}
            <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex justify-end">
              <span className="text-[10px] font-mono text-slate-600">SMC Physics Concept Glossary</span>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
