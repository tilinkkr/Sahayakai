import React from 'react';

const QuickActionDock = () => {
    return (
        <div className="h-20 flex items-center justify-center px-6 border-t border-black bg-white z-20">
            {/* Action Buttons as per design spec */}
            <div className="flex gap-8">
                <button className="flex flex-col items-center gap-1 group">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors border border-slate-200">
                        <span className="text-xl font-light">+</span>
                    </div>
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">New Lesson</span>
                </button>

                <button className="flex flex-col items-center gap-1 group">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors border border-slate-200">
                        <span className="text-xl font-light">📝</span>
                    </div>
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">Generate Worksheet</span>
                </button>

                <button className="flex flex-col items-center gap-1 group">
                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors border border-slate-200">
                        <span className="text-xl font-light">💡</span>
                    </div>
                    <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">Explain Concept</span>
                </button>
            </div>
        </div>
    );
};

export default QuickActionDock;
