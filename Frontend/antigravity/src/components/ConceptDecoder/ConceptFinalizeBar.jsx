import React from 'react';
import { CheckCircle, Lock, Download } from 'lucide-react';

const ConceptFinalizeBar = ({ status, dispatch, onExport }) => {
    const isFinalized = status === 'FINAL';

    if (isFinalized) {
        return (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center gap-2">
                    <div className="bg-green-100 p-1.5 rounded-full">
                        <CheckCircle size={20} className="text-green-600" />
                    </div>
                    <div>
                        <p className="font-semibold text-green-900">Concept Finalized</p>
                        <p className="text-xs text-green-700">Ready for classroom distribution</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-white px-3 py-1 rounded border border-slate-200">
                        <Lock size={12} />
                        <span>v1.0 Locked</span>
                    </div>

                    {onExport && (
                        <button
                            onClick={onExport}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white text-green-700 border border-green-200 hover:bg-green-50 rounded text-xs font-medium transition-colors"
                        >
                            <Download size={14} />
                            Export JSON
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // Only show the button if we have content (basic check usually done in parent, but good to have safeguard UI)
    return (
        <div className="mt-6 flex justify-end">
            <button
                onClick={() => dispatch({ type: 'FINALIZE' })}
                className="px-6 py-2.5 bg-black text-white hover:bg-slate-800 rounded-lg font-medium shadow-sm active:scale-95 transition-all flex items-center gap-2"
            >
                <CheckCircle size={18} />
                Finalize Concept
            </button>
        </div>
    );
};

export default ConceptFinalizeBar;
