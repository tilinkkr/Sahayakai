import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ErrorCard = ({ message, onRetry }) => {
    return (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between mb-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start">
                <div className="bg-white p-2 rounded-lg border border-red-100 shadow-sm mr-4">
                    <AlertCircle className="text-red-500" size={24} />
                </div>
                <div>
                    <h3 className="text-slate-800 font-bold text-lg">Unable to Complete Request</h3>
                    <p className="text-slate-600 mt-1 max-w-xl text-sm leading-relaxed">
                        {message || "We encountered a temporary issue while connecting to the knowledge base. This might be due to low connectivity."}
                    </p>
                </div>
            </div>

            {onRetry && (
                <button
                    onClick={onRetry}
                    className="mt-4 md:mt-0 flex items-center px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium text-sm transition-colors shadow-sm"
                >
                    <RefreshCw size={14} className="mr-2" />
                    Try Again
                </button>
            )}
        </div>
    );
};

export default ErrorCard;
