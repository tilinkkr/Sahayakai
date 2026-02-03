import React from 'react';
import { Cloud, Wifi, WifiOff, AlertTriangle } from 'lucide-react';

const ConnectivityBeacon = ({ status = 'online' }) => {

    // Configuration for each state
    const config = {
        online: {
            color: 'bg-emerald-500',
            textColor: 'text-emerald-700',
            bgColor: 'bg-emerald-50',
            borderColor: 'border-emerald-200',
            label: 'Cloud Sync',
            icon: Cloud,
            tooltip: 'Cloud Sync Active',
            pulse: true
        },
        limited: {
            color: 'bg-amber-500',
            textColor: 'text-amber-700',
            bgColor: 'bg-amber-50',
            borderColor: 'border-amber-200',
            label: 'Limited',
            icon: AlertTriangle,
            tooltip: 'Connectivity Limited - Some features may be unavailable',
            pulse: true
        },
        offline: {
            color: 'bg-slate-400',
            textColor: 'text-slate-600',
            bgColor: 'bg-slate-100',
            borderColor: 'border-slate-200',
            label: 'Local Mode',
            icon: WifiOff,
            tooltip: 'Offline – Using Cached Content',
            pulse: false
        }
    };

    const activeConfig = config[status] || config.online;
    const Icon = activeConfig.icon;

    return (
        <div className="group relative flex items-center">
            {/* Main Beacon Chip */}
            <div className={`
                flex items-center space-x-2 px-3 py-1.5 rounded-full border transition-all duration-300
                ${activeConfig.bgColor} ${activeConfig.borderColor}
            `}>
                <div className="relative flex items-center justify-center">
                    {/* Status Dot with Pulse */}
                    <div className={`w-2 h-2 rounded-full ${activeConfig.color} relative z-10`}></div>
                    {activeConfig.pulse && (
                        <div className={`absolute w-3 h-3 rounded-full ${activeConfig.color} opacity-75 animate-ping`}></div>
                    )}
                </div>

                <span className={`text-xs font-semibold ${activeConfig.textColor}`}>
                    {activeConfig.label}
                </span>

                {/* Optional Icon for extra clarity */}
                <Icon size={12} className={`${activeConfig.textColor} opacity-60 ml-1`} />
            </div>

            {/* Premium Tooltip */}
            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-max px-3 py-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-xl pointer-events-none z-50">
                <div className="relative">
                    {activeConfig.tooltip}
                    {/* Tooltip Arrow */}
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-800 rotate-45 -translate-y-1/2"></div>
                </div>
            </div>
        </div>
    );
};

export default ConnectivityBeacon;
