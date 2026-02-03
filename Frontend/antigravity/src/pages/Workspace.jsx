import CommandPanel from '../components/CommandPanel';
import ResponseCard from '../components/ResponseCard';
import ErrorCard from '../components/ErrorCard';
import { Layers, Trash2 } from 'lucide-react';
import { useAgents } from '../context/AgentContext';
import { useState } from 'react';

const Workspace = () => {
    const [feed, setFeed] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const { updateAgentStatus, resetAgents } = useAgents();

    // Debug Logs for Reliability
    console.log("[Workspace] Render State:", { feedLength: feed?.length, isProcessing });

    // Mock processing logic
    const handleCommand = (cmd) => {
        setIsProcessing(true);
        resetAgents();

        // 1. Planner Phase
        updateAgentStatus('planner', 'working');

        setTimeout(() => {
            updateAgentStatus('planner', 'done');

            // 2. Execution Phase (Simulate parallel agents)
            updateAgentStatus('search', 'working');
            updateAgentStatus('rag_ncert', 'working');

            setTimeout(() => {
                updateAgentStatus('search', 'done');
                updateAgentStatus('rag_ncert', 'done');

                // Simulate Error
                if (cmd.toLowerCase().includes('error')) {
                    updateAgentStatus('critic', 'error');
                    setFeed(prev => [{
                        id: Date.now(),
                        isError: true,
                        message: "The Critic Agent flagged a potential inaccuracy in the source material and halted generation to prevent misinformation."
                    }, ...prev]);
                    setIsProcessing(false);
                    return;
                }

                updateAgentStatus('critic', 'working');

                // 3. Finalize
                setTimeout(() => {
                    updateAgentStatus('critic', 'done');

                    const newResponse = generateMockResponse(cmd);
                    setFeed(prev => [newResponse, ...prev]);
                    setIsProcessing(false);
                }, 800);

            }, 1500);

        }, 800);
    };

    const generateMockResponse = (cmd) => {
        // Basic Keyword matching for demo
        const lower = cmd.toLowerCase();

        let type = 'concept';
        let title = 'General Explanation';
        let content = 'Here is the information you requested based on standard curriculum guidelines...';
        let isOffline = false;

        // Offline Simulation
        if (lower.includes('offline') || lower.includes('cache')) {
            isOffline = true;
            content = "This content was retrieved from the local cache because logical connectivity is simulating offline mode.";
        }

        // Multi-Grade Simulation
        if (lower.includes('grade') && (lower.includes('and') || lower.includes(','))) {
            type = 'lesson';
            title = 'Multi-Grade Lesson Plan: ' + (cmd.split('about')[1] || 'Topic');
            content = [
                { grade: 1, text: "Story Mode: Once upon a time in the land of Science..." },
                { grade: 3, text: "Worksheet: Fill in the blanks with the correct terms..." },
                { grade: 5, text: "Experiment: Let's test the hypothesis using these materials..." }
            ];
        } else if (lower.includes('lesson')) {
            type = 'lesson';
            title = 'Lesson Plan: ' + (cmd.split('about')[1] || 'Topic');
            content = "1. **Objectives**: Students will understand...\n2. **Materials**: Chart paper, markers...\n3. **Activity**: Group discussion...";
        } else if (lower.includes('worksheet') || lower.includes('quiz')) {
            type = 'worksheet';
            title = 'Activity Sheet';
            content = "Q1. Define the term...\nQ2. Match the following...\n\n(See attached PDF for full layout)";
        } else if (lower.includes('image') || lower.includes('diagram')) {
            type = 'visual';
            title = 'Visual Aid';
            content = "[Generated Diagram would appear here]\nFigure 1.1: Visual representation of the concept.";
        }

        return {
            id: Date.now(),
            type,
            title,
            content,
            language: 'English',
            source: isOffline ? 'Local Cache' : 'NCERT Database',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isOffline
        };
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">

            {/* Header */}
            <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 bg-brand-100 rounded-lg text-brand-600">
                    <Layers size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Teacher Workspace</h1>
                    <p className="text-slate-500">Design lessons, create materials, and clear doubts.</p>
                </div>
            </div>

            {/* Demo Reset */}
            <div className="absolute top-6 right-6">
                {feed.length > 0 && (
                    <button onClick={clearFeed} className="text-slate-400 hover:text-red-500 transition-colors p-2" title="Reset Demo">
                        <Trash2 size={18} />
                    </button>
                )}
            </div>

            {/* Input Section */}
            <CommandPanel onSubmit={handleCommand} isProcessing={isProcessing} />

            {/* Output Feed */}
            <div className="space-y-6">
                {feed.length === 0 && !isProcessing && (
                    <div className="text-center py-12 text-slate-400">
                        <p>No active tasks. Start by typing a command above.</p>
                    </div>
                )}

                {isProcessing && (
                    <div className="w-full bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
                        <div className="h-4 bg-slate-100 rounded w-1/4 mb-4"></div>
                        <div className="space-y-3">
                            <div className="h-3 bg-slate-100 rounded w-3/4"></div>
                            <div className="h-3 bg-slate-100 rounded w-full"></div>
                            <div className="h-3 bg-slate-100 rounded w-5/6"></div>
                        </div>
                    </div>
                )}

                {Array.isArray(feed) && feed.map((item) => (
                    item.isError ? (
                        <ErrorCard key={item.id} message={item.message} onRetry={() => handleCommand('retry')} />
                    ) : (
                        <ResponseCard key={item.id} {...item} />
                    )
                ))}
            </div>
        </div>
    );
};

export default Workspace;
