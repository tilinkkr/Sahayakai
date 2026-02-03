import React, { useState } from 'react';
import CommandCenterLayout from './components/CommandCenter/CommandCenterLayout';
import GlobalStatusBar from './components/CommandCenter/GlobalStatusBar';
import PulsePanel from './components/CommandCenter/PulsePanel';
import QuickActionDock from './components/CommandCenter/QuickActionDock';
import ErrorBoundary from './components/ErrorBoundary';
import { AgentProvider } from './context/AgentContext';
import { AppProvider, useAppContext } from './context/AppContext';

import DashboardHome from './components/Dashboard/DashboardHome';
import ConceptDecoder from './components/ConceptDecoder/ConceptDecoder';
import LessonArchitect from './components/LessonArchitect/LessonArchitect';
import ExamFoundry from './components/ExamFoundry/ExamFoundry';
import MultiGradeManager from './components/MultiGradeManager/MultiGradeManager';
import ContextConfigPanel from './components/ContextEngine/ContextConfigPanel';

// Inner Component to consume Context
const AppContent = () => {
  const { currentView } = useAppContext();
  const [activeFeature, setActiveFeature] = useState(null);

  // Show configuration panel
  if (currentView === 'CONFIG') {
    return <ContextConfigPanel />;
  }

  // Handle feature navigation
  const handleNavigate = (featureId) => {
    setActiveFeature(featureId);
  };

  const handleBackToDashboard = () => {
    setActiveFeature(null);
  };

  // Show Dashboard Home (default workspace view)
  if (!activeFeature) {
    return <DashboardHome onNavigate={handleNavigate} />;
  }

  // Show specific feature
  let mainStageComponent;
  switch (activeFeature) {
    case 'concept':
      mainStageComponent = <ConceptDecoder />;
      break;
    case 'lesson':
      mainStageComponent = <LessonArchitect />;
      break;
    case 'exam':
      mainStageComponent = <ExamFoundry />;
      break;
    case 'multigrade':
      mainStageComponent = <MultiGradeManager />;
      break;
    case 'transparency':
      // Placeholder for now - will implement these features
      mainStageComponent = (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {activeFeature.charAt(0).toUpperCase() + activeFeature.slice(1)} Feature
            </h2>
            <p className="text-slate-600 mb-4">Coming soon...</p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      );
      break;
    default:
      mainStageComponent = <DashboardHome onNavigate={handleNavigate} />;
  }

  return (
    <CommandCenterLayout
      statusBar={<GlobalStatusBar />}
      pulsePanel={<PulsePanel />}
      mainStage={mainStageComponent}
      actionDock={<QuickActionDock onBackToDashboard={handleBackToDashboard} />}
    />
  );
};

function App() {
  return (
    <AppProvider>
      <AgentProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </AgentProvider>
    </AppProvider>
  );
}

export default App;

