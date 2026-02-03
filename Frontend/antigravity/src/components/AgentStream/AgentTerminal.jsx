import React, { memo, useEffect, useRef } from 'react';
import { Terminal, Minimize2, Maximize2, Activity, CheckCircle, XCircle, Loader, BookOpen } from 'lucide-react';

// Memoized LogLine Component (Performance Optimization)
const LogLine = memo(({ log }) => {
    const typeColors = {
        info: 'text-slate-400',
        success: 'text-emerald-400',
        error: 'text-red-400',
        warning: 'text-yellow-400',
    };

    const typeIcons = {
        info: '→',
        success: '✓',
        error: '✗',
        warning: '⚠',
    };

    return (
        <div className="flex items-start gap-3 py-1 font-mono text-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
            <span className={`${typeColors[log.type]} flex-shrink-0`}>
                {typeIcons[log.type]}
            </span>
            <span className={`${typeColors[log.type]} flex-1`}>
                {log.text}
            </span>
            <span className="text-slate-600 text-xs flex-shrink-0">
                {new Date(log.timestamp).toLocaleTimeString()}
            </span>
        </div>
    );
});

const AgentTerminal = ({
    status = 'IDLE',
    logs = [],
    confidence = 0,
    sources = [],
    isMinimized = false,
    onToggleMinimize
}) => {
    const logsEndRef = useRef(null);

    // Auto-scroll to latest log
    useEffect(() => {
        if (logsEndRef.current && !isMinimized) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs, isMinimized]);

    const statusConfig = {
        IDLE: { label: 'Idle', color: 'text-slate-500', icon: Terminal, bgColor: 'bg-slate-500/10' },
        RUNNING: { label: 'Thinking', color: 'text-blue-400', icon: Loader, bgColor: 'bg-blue-500/10' },
        COMPLETE: { label: 'Complete', color: 'text-emerald-400', icon: CheckCircle, bgColor: 'bg-emerald-500/10' },
        ERROR: { label: 'Error', color: 'text-red-400', icon: XCircle, bgColor: 'bg-red-500/10' },
    };

    // Confidence color coding (Sprint 3: Trust Signals)
    const getConfidenceConfig = (score) => {
        if (score >= 71) return {
            label: 'High Confidence',
            color: 'from-emerald-500 to-green-500',
            textColor: 'text-emerald-400'
        };
        if (score >= 41) return {
            label: 'Medium Confidence',
            color: 'from-amber-500 to-yellow-500',
            textColor: 'text-amber-400'
        };
        return {
            label: 'Low Confidence',
            color: 'from-red-500 to-orange-500',
            textColor: 'text-red-400'
        };
    };

    const currentStatus = statusConfig[status] || statusConfig.IDLE;
    const StatusIcon = currentStatus.icon;
    const confidenceConfig = getConfidenceConfig(confidence);

    return (
        <div className={`fixed bottom-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${isMinimized ? 'translate-y-[calc(100%-3rem)]' : 'translate-y-0'
            }`}>
            <div className="bg-slate-950 border-t-2 border-slate-700 shadow-2xl">

                {/* Terminal Header */}
                <div className="h-12 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-4">
                    <div className="flex items-center gap-4">
                        {/* Status Indicator */}
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${currentStatus.bgColor}`}>
                            <StatusIcon size={14} className={`${currentStatus.color} ${status === 'RUNNING' ? 'animate-spin' : ''}`} />
                            <span className={`text-xs font-bold uppercase tracking-wider ${currentStatus.color}`}>
                                {currentStatus.label}
                            </span>
                        </div>

                        {/* Confidence Meter (Enhanced Sprint 3) */}
                        {status !== 'IDLE' && (
                            <div className="flex items-center gap-3">
                                <span className="text-xs text-slate-500 font-mono">Confidence:</span>
                                <div className="flex flex-col gap-1">
                                    <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full bg-gradient-to-r ${confidenceConfig.color} transition-all duration-500 ease-out`}
                                            style={{ width: `${confidence}%` }}
                                        />
                                    </div>
                                    <span className={`text-[10px] font-mono font-bold ${confidenceConfig.textColor}`}>
                                        {confidenceConfig.label}
                                    </span>
                                </div>
                                <span className="text-xs text-slate-400 font-mono font-bold">{confidence}%</span>
                            </div>
                        )}
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 font-mono mr-2">Agent Terminal</span>
                        <button
                            onClick={onToggleMinimize}
                            className="p-1.5 hover:bg-slate-800 rounded transition-colors text-slate-400 hover:text-white"
                            title={isMinimized ? 'Maximize' : 'Minimize'}
                        >
                            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                        </button>
                    </div>
                </div>

                {/* Log Stream */}
                <div className="h-64 overflow-y-auto bg-slate-950 p-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
                    {/* Sprint 4: Defensive rendering - safe array check */}
                    {!logs || logs.length === 0 ? (
                        <div className="flex items-center justify-center h-full text-slate-600 font-mono text-sm italic">
                            Waiting for agent activity...
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {logs.map((log) => (
                                <LogLine key={log.id} log={log} />
                            ))}

                            {/* Blinking Cursor (Active Thinking) */}
                            {status === 'RUNNING' && (
                                <div className="flex items-center gap-3 py-1 font-mono text-sm">
                                    <span className="text-blue-400">▸</span>
                                    <span className="text-blue-400 inline-flex items-center">
                                        Processing
                                        <span className="inline-block w-2 h-4 bg-blue-400 ml-1 animate-pulse"></span>
                                    </span>
                                </div>
                            )}

                            {/* Auto-scroll anchor */}
                            <div ref={logsEndRef} />
                        </div>
                    )}

                    {/* Source Citations (Sprint 3: Trust Signals) */}
                    {sources.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-slate-800">
                            <div className="flex items-center gap-2 mb-3">
                                <BookOpen size={14} className="text-slate-500" />
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    Sources Referenced
                                </span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {sources.map((source) => (
                                    <div
                                        key={source.id}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-slate-300 hover:bg-slate-700 transition-colors"
                                    >
                                        <BookOpen size={12} className="text-slate-500" />
                                        {source.url ? (
                                            <a
                                                href={source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-blue-400 transition-colors"
                                            >
                                                {source.title}
                                            </a>
                                        ) : (
                                            <span>{source.title}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AgentTerminal;
