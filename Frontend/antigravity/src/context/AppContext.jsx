import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// 1. Defensiveness: Default State (Safe Fallback)
const DEFAULT_CONTEXT = {
    board: 'NCERT',   // Valid default fallback
    language: 'English',
    grade: '6',       // Valid default fallback
    isOffline: false,
};

// 2. Create Context
const AppContext = createContext({
    context: DEFAULT_CONTEXT,
    currentView: 'CONFIG', // 'CONFIG' | 'WORKSPACE'
    updateContext: () => { },
    toggleOffline: () => { },
    initializeSession: () => { },
});

// 3. Provider Implementation
export const AppProvider = ({ children }) => {
    // Load from localStorage or use default
    const [context, setContext] = useState(() => {
        try {
            const saved = localStorage.getItem('sahayak_context');
            return saved ? JSON.parse(saved) : DEFAULT_CONTEXT;
        } catch (e) {
            return DEFAULT_CONTEXT;
        }
    });

    // View State: Always start at CONFIG to ensure user sees the setup screen
    // This ensures fresh load always shows board/grade selection
    const [currentView, setCurrentView] = useState('CONFIG');

    // Generic Updater: updateContext('language', 'Hindi')
    const updateContext = useCallback((key, value) => {
        setContext((prev) => {
            const newState = { ...prev, [key]: value };
            // Persist on change
            localStorage.setItem('sahayak_context', JSON.stringify(newState));
            return newState;
        });
    }, []);

    // Specific Action: Toggle Offline Mode
    const toggleOffline = useCallback(() => {
        setContext((prev) => {
            const newState = { ...prev, isOffline: !prev.isOffline };
            localStorage.setItem('sahayak_context', JSON.stringify(newState));
            return newState;
        });
    }, []);

    // Action: Initialize Session (Move to Workspace)
    const initializeSession = useCallback(() => {
        setCurrentView('WORKSPACE');
    }, []);

    return (
        <AppContext.Provider value={{ context, currentView, updateContext, toggleOffline, initializeSession }}>
            {children}
        </AppContext.Provider>
    );
};

// 4. Hook for easy access
export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error("useAppContext must be used within an AppProvider");
    }
    return context;
};

export default AppContext;
