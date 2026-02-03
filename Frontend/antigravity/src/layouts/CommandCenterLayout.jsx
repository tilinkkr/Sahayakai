import React from 'react';

const CommandCenterLayout = ({
    statusBar,
    pulsePanel,
    mainStage,
    actionDock
}) => {
    return (
        <div className="h-screen w-screen bg-white text-slate-900 overflow-hidden font-sans">
            {/* CSS Grid Container */}
            <div className="grid grid-cols-12 grid-rows-[auto_1fr_auto] h-full w-full">

                {/* ROW 1: Global Status Bar (Span 12) */}
                <div className="col-span-12 border-b border-black">
                    {statusBar}
                </div>

                {/* ROW 2: Main Workspace Split */}
                <div className="col-span-12 flex h-full overflow-hidden">

                    {/* Zone A: Pulse Panel (Left Rail) */}
                    <div className="w-80 border-r border-black h-full bg-slate-50 flex-shrink-0">
                        {pulsePanel}
                    </div>

                    {/* Zone B: Main Stage (Timeline/Canvas) */}
                    <div className="flex-1 h-full overflow-auto bg-white relative">
                        {mainStage}
                    </div>
                </div>

                {/* ROW 3: Quick Action Dock (Span 12) */}
                <div className="col-span-12 border-t border-black bg-white z-20">
                    {actionDock}
                </div>

            </div>
        </div>
    );
};

export default CommandCenterLayout;
