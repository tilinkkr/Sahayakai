import React from 'react';
import { Lock, FileDown, CheckCircle, FileJson } from 'lucide-react';

const ExamFinalizeBar = ({ status, dispatch }) => {
    const isFinalized = status === 'FINALIZED';

    if (isFinalized) {
        return (
            <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-green-800 font-bold">
                        <CheckCircle size={20} />
                        <span>Exam Locked & Verified</span>
                    </div>
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-white rounded border border-green-200 text-[10px] font-mono text-green-700">
                        <Lock size={10} />
                        VERSION 1.0
                    </div>
                </div>

                <div className="flex gap-3">
                    <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-green-300 rounded text-green-700 font-medium hover:bg-green-100 transition-colors shadow-sm">
                        <FileDown size={16} />
                        Export PDF (A4)
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-white border border-green-300 rounded text-green-700 font-medium hover:bg-green-100 transition-colors shadow-sm">
                        <FileJson size={16} />
                        Download JSON
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-8">
            <button
                onClick={() => dispatch({ type: 'FINALIZE_EXAM' })}
                className="w-full py-4 bg-black text-white rounded-lg font-bold tracking-wide hover:bg-slate-800 transition-all shadow-md hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
            >
                <Lock size={18} />
                FINALIZE EXAM
            </button>
            <p className="text-center text-xs text-slate-400 mt-2">
                Locks generated content for distribution. Irreversible.
            </p>
        </div>
    );
};

export default ExamFinalizeBar;
