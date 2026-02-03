import React, { useState } from 'react';
import { Send, RotateCcw, Sparkles } from 'lucide-react';

const CommandPanel = ({ onSubmit, isProcessing }) => {
    const [command, setCommand] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!command.trim()) return;
        onSubmit(command);
        setCommand('');
    };

    const clearCommand = () => setCommand('');

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 transition-all">
            <div className="flex items-center space-x-2 mb-2 text-brand-600 font-medium">
                <Sparkles size={18} />
                <span className="text-sm uppercase tracking-wide">Classroom Assistant</span>
            </div>

            <form onSubmit={handleSubmit} className="relative">
                <label htmlFor="command-input" className="sr-only">
                    What do you want to create today?
                </label>

                <textarea
                    id="command-input"
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    placeholder="E.g., Draw a diagram of the human heart for Grade 5..."
                    className="w-full min-h-[120px] p-4 text-base text-slate-700 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none transition-shadow placeholder:text-slate-400"
                    disabled={isProcessing}
                />

                <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-slate-400">
                        Shift + Enter for new line • Teacher Mode Active
                    </p>

                    <div className="flex space-x-3">
                        <button
                            type="button"
                            onClick={clearCommand}
                            disabled={!command || isProcessing}
                            className="flex items-center px-4 py-2 text-sm font-medium text-slate-500 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50 transition-colors"
                        >
                            <RotateCcw size={16} className="mr-2" />
                            Reset
                        </button>

                        <button
                            type="submit"
                            disabled={!command.trim() || isProcessing}
                            className="flex items-center px-6 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all transform active:scale-95"
                        >
                            {isProcessing ? (
                                <span className="flex items-center">Thinking...</span>
                            ) : (
                                <>
                                    <Send size={16} className="mr-2" />
                                    Create Material
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CommandPanel;
