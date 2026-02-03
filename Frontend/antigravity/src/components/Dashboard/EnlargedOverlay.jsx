import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function EnlargedOverlay({ item, onClose }) {
    const [isVisible, setIsVisible] = useState(false);

    // Trigger animation after mounting
    useEffect(() => {
        if (item) {
            // Double RAF to ensure browser paint before transition
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    setIsVisible(true);
                });
            });
        } else {
            setIsVisible(false);
        }
    }, [item]);

    const handleClose = (e) => {
        if (e) e.stopPropagation();
        setIsVisible(false);
        // Wait for animation to finish before unmounting (300ms)
        setTimeout(onClose, 300);
    };

    // Listen for ESC key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') handleClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    });

    if (!item) return null;

    return (
        // 1. BACKDROP: Fixed position, full screen
        <div
            className={`
        fixed inset-0 z-50 flex items-center justify-center 
        bg-white transition-opacity duration-300
        ${isVisible ? 'opacity-100' : 'opacity-0'}
      `}
            onClick={handleClose}
        >
            {/* 2. THE CARD: Scale animation for "Enlarging" effect */}
            <div
                onClick={(e) => e.stopPropagation()}
                className={`
          w-full h-full bg-white
          transform transition-all duration-300 ease-out origin-center
          flex flex-col relative overflow-hidden
          ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
        `}
            >
                {/* Header */}
                <div className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shrink-0 shadow-sm z-10">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                            {item.icon && (
                                <div className="p-2 rounded-lg bg-slate-100">
                                    <item.icon size={20} className="text-slate-700" />
                                </div>
                            )}
                            <span className="text-lg">{item.title}</span>
                        </h2>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="hidden md:inline-block text-[10px] font-mono text-slate-400 tracking-wider uppercase bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                            Focus Mode Active
                        </span>
                        <button
                            onClick={handleClose}
                            className="p-2 hover:bg-slate-100 text-slate-500 hover:text-red-500 rounded-full transition-colors group"
                            title="Close (Esc)"
                        >
                            <X size={24} className="transition-transform group-hover:rotate-90" />
                        </button>
                    </div>
                </div>

                {/* Scrollable Content Area - IMPORTANT: w-full h-full */}
                <div className="flex-1 overflow-y-auto bg-slate-50/30">
                    <div className="w-full min-h-full p-4 md:p-8">
                        {/* Render the component passed in the item's content property */}
                        {item.content}
                    </div>
                </div>
            </div>
        </div>
    );
}
