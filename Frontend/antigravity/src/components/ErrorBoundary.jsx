import React from "react";
import { AlertTriangle } from "lucide-react";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error("UI Error Caught by Boundary:", error, info);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-8 flex flex-col items-center justify-center text-center bg-red-50 rounded-xl border border-red-100 m-4">
                    <div className="bg-white p-3 rounded-full shadow-sm mb-4">
                        <AlertTriangle className="text-red-500" size={32} />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Something went wrong</h2>
                    <p className="text-slate-600 mt-2 max-w-md text-sm">
                        We encountered an unexpected error in this section. The technical details have been logged.
                    </p>
                    <div className="mt-4 p-4 bg-slate-900 text-red-300 text-xs font-mono rounded text-left w-full max-w-lg overflow-auto">
                        {this.state.error?.toString()}
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-6 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
                    >
                        Reload Application
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
