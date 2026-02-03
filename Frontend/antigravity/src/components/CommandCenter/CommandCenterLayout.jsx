import React from 'react';

/**
 * CommandCenterLayout
 * Main layout wrapper for the Antigravity workspace.
 * Provides a structured grid for Status Bar, Pulse Panel, Main Stage, and Action Dock.
 */
const CommandCenterLayout = ({ statusBar, pulsePanel, mainStage, actionDock }) => {
    return (
        <div className="h-screen w-screen flex flex-col bg-slate-50 overflow-hidden">
            {/* Top Status Bar */}
            <div className="flex-shrink-0 z-50">
                {statusBar}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left: Pulse Panel */}
                <div className="w-80 flex-shrink-0 border-r border-slate-200 bg-white overflow-y-auto">
                    {pulsePanel}
                </div>

                {/* Center: Main Stage */}
                <div className="flex-1 overflow-hidden">
                    {mainStage}
                </div>

                {/* Right: Action Dock */}
                <div className="w-16 flex-shrink-0 border-l border-slate-200 bg-white">
                    {actionDock}
                </div>
            </div>
        </div>
    );
};

export default CommandCenterLayout;
