import React, { useEffect, useRef } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

const BlueprintOutput = ({ chunks, status }) => {
    const bottomRef = useRef(null);

    // Auto-scroll to bottom as new chunks arrive
    useEffect(() => {
        if (status === 'streaming') {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chunks, status]);

    if (status === 'error') {
        return (
            <div className="border border-red-300 bg-red-50 p-6 rounded-lg flex items-start gap-4 text-red-900">
                <AlertTriangle className="flex-shrink-0 mt-0.5" />
                <div>
                    <h3 className="font-bold">Generation Failed</h3>
                    <p className="text-sm mt-1 text-red-700">Unable to generate lesson. The system has switched to offline-safe mode. Please check your connection or try again.</p>
                </div>
            </div>
        );
    }

    if (status === 'idle' && chunks.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-lg p-12">
                <p>Ready to generate. Click "Start Blueprint" to begin.</p>
            </div>
        )
    }

    return (
        <div className="space-y-6 font-serif text-slate-800">
            {chunks.map((c, i) => {
                // Simple Markdown-like parsing for demo purposes
                if (c.startsWith('## ')) {
                    return <h2 key={i} className="text-2xl font-bold text-slate-900 pb-2 border-b border-slate-100">{c.replace('## ', '')}</h2>
                }
                if (c.startsWith('**')) {
                    return <p key={i} className="leading-relaxed bg-yellow-50/50 p-2 rounded border border-yellow-100/50">{c}</p>
                }
                return (
                    <p key={i} className="leading-relaxed text-lg">
                        {c}
                    </p>
                )
            })}

            {status === 'streaming' && (
                <div className="flex items-center gap-2 text-sm text-blue-500 font-medium py-2 animate-pulse">
                    <Loader2 className="animate-spin" size={16} />
                    <span>Drafting next section...</span>
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
};

export default BlueprintOutput;
