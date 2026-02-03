import React from 'react';
import { CheckCircle, Lock } from 'lucide-react';

const FinalizeBar = ({ finalized, onFinalize, canFinalize }) => {
    if (finalized) {
        return (
            <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between text-green-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-2">
                    <CheckCircle size={20} className="text-green-600" />
                    <span className="font-semibold">Lesson Finalized & Export Ready</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-700">
                    <Lock size={14} />
                    <span>Version 1.0 Locked</span>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-8 flex justify-end">
            <button
                onClick={onFinalize}
                disabled={!canFinalize}
                className={`
            px-6 py-2 rounded font-medium transition-all flex items-center gap-2
            ${!canFinalize
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700 shadow-sm hover:shadow-md active:scale-95'
                    }
          `}
            >
                <CheckCircle size={18} />
                Finalize Lesson
            </button>
        </div>
    );
};

export default FinalizeBar;
