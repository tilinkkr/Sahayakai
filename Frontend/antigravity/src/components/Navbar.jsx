import React from 'react';
import { Search, Bell, HelpCircle, Wifi, WifiOff } from 'lucide-react';
import { useAgents } from '../context/AgentContext';

const Navbar = () => {
    const { networkStatus, toggleNetwork } = useAgents();
    return (
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm">
            {/* Search / Breadcrumbs */}
            <div className="flex items-center flex-1">
                <div className="relative w-full max-w-md">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search size={18} className="text-slate-400" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search classes, lessons, or students..."
                        className="w-full py-2 pl-10 pr-4 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-4">
                {/* Network Toggle (Demo) */}
                <button
                    onClick={toggleNetwork}
                    className={`flex items-center px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${networkStatus === 'online'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
                        }`}
                >
                    {networkStatus === 'online' ? (
                        <>
                            <Wifi size={14} className="mr-1.5" />
                            <span className="relative flex h-2 w-2 mr-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Online
                        </>
                    ) : (
                        <>
                            <WifiOff size={14} className="mr-1.5" />
                            Offline Mode
                        </>
                    )}
                </button>

                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <HelpCircle size={20} />
                </button>
                <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <Bell size={20} />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
            </div>
        </header>
    );
};

export default Navbar;
