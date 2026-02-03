import React from 'react';
import { Wifi, Search, Bell, Settings, WifiOff, User, Globe, ChevronDown } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const GlobalStatusBar = () => {
    const { context, updateContext, toggleOffline } = useAppContext();
    const { board, language, grade, isOffline } = context;

    const LANGUAGES = ['English', 'Hindi', 'Bengali', 'Odia'];

    return (
        <div className="h-10 flex items-center justify-between px-4 bg-white text-xs font-medium tracking-wide shadow-sm z-50 relative">
            {/* Left: Branding & Context */}
            <div className="flex items-center space-x-4">
                <span className="font-bold text-slate-900 uppercase tracking-wider">SAHAYAK AI</span>
                <span className="text-slate-300">|</span>

                {/* Board & Grade (Read Only) */}
                <div className="flex items-center gap-1.5 text-slate-500 font-mono">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-bold border border-slate-200">
                        {board}
                    </span>
                    <span>•</span>
                    <span>{grade}</span>
                </div>

                {/* Language Selector (Active) */}
                <div className="relative group flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 px-2 py-0.5 rounded border border-transparent hover:border-slate-200 transition-all cursor-pointer">
                    <Globe size={12} className="text-slate-400 group-hover:text-blue-500" />
                    <select
                        value={language}
                        onChange={(e) => updateContext('language', e.target.value)}
                        className="bg-transparent outline-none appearance-none cursor-pointer text-slate-700 font-semibold pr-4"
                    >
                        {LANGUAGES.map(lang => (
                            <option key={lang} value={lang}>{lang}</option>
                        ))}
                    </select>
                    <ChevronDown size={10} className="absolute right-1 text-slate-400 pointer-events-none" />
                </div>
            </div>

            {/* Right: Tools & Identity */}
            <div className="flex items-center space-x-6">

                {/* Offline Toggle (Active) */}
                <button
                    onClick={toggleOffline}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-all duration-300 ${isOffline
                        ? 'bg-red-50 border-red-200 hover:bg-red-100 text-red-700'
                        : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-700'
                        }`}
                    title="Click to toggle connection state"
                >
                    {isOffline ? (
                        <>
                            <WifiOff size={14} />
                            <span className="font-bold">OFFLINE</span>
                        </>
                    ) : (
                        <>
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="font-bold">ONLINE</span>
                        </>
                    )}
                </button>

                <div className="h-4 w-px bg-slate-200"></div>

                {/* User Identity */}
                <div className="flex items-center space-x-2 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer">
                    <div className="w-8 h-8 bg-brand-50 rounded-full flex items-center justify-center border border-brand-100">
                        <User size={14} className="text-brand-600" />
                    </div>
                    <div className="flex flex-col leading-tight">
                        <span className="text-xs font-bold">Sarah Jenkins</span>
                        <span className="text-[10px] text-slate-400 font-medium">Teacher Admin</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GlobalStatusBar;
