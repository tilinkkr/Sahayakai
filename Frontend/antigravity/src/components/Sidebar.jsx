import React, { useState } from 'react';
import { Home, GraduationCap, Users, Settings, BookOpen, Menu, ChevronLeft, ChevronRight } from 'lucide-react';
import AgentStatusPanel from './AgentStatusPanel';

const Sidebar = ({ isCollapsed, toggleSidebar }) => {
    const menuItems = [
        { icon: Home, label: 'Dashboard', active: true },
        { icon: BookOpen, label: 'Curriculum' },
        { icon: GraduationCap, label: 'Classes' },
        { icon: Users, label: 'Students' },
        { icon: Settings, label: 'Settings' },
    ];

    return (
        <div
            className={`h-screen bg-slate-900 text-white flex flex-col transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
                {!isCollapsed && (
                    <span className="font-bold text-xl tracking-tight text-brand-500">Antigravity</span>
                )}
                <button
                    onClick={toggleSidebar}
                    className="p-1 rounded hover:bg-slate-800 transition-colors"
                >
                    {isCollapsed ? <Menu size={24} /> : <ChevronLeft size={24} />}
                </button>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 py-6 space-y-2">
                {menuItems.map((item, index) => (
                    <div
                        key={index}
                        className={`flex items-center px-4 py-3 mx-2 rounded-lg cursor-pointer transition-colors ${item.active
                            ? 'bg-brand-600 text-white'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                    >
                        <item.icon size={24} strokeWidth={1.5} />
                        {!isCollapsed && (
                            <span className="ml-4 font-medium whitespace-nowrap">{item.label}</span>
                        )}

                        {/* Tooltip for collapsed state could go here */}
                    </div>
                ))}
            </nav>

            <AgentStatusPanel isCollapsed={isCollapsed} />

            {/* Footer Info */}
            <div className="p-4 border-t border-slate-800">
                <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-purple-500 flex items-center justify-center font-bold text-sm">
                        T
                    </div>
                    {!isCollapsed && (
                        <div className="ml-3">
                            <p className="text-sm font-medium">Tilin B.</p>
                            <p className="text-xs text-slate-500">Admin</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
