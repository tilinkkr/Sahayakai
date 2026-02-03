import React, { useReducer, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import api from '../../services/api';
import ConceptFinalizeBar from './ConceptFinalizeBar';
import { BookOpen, BrainCircuit, Languages, Image as ImageIcon, Send, AlertCircle, Loader2, Maximize2, X } from 'lucide-react'; // Added Loader2, Maximize2, X

// Improved Skeleton Component for "Trust & Patience"
const TextSkeleton = ({ lines = 3, className = "" }) => (
    <div className={`animate-pulse space-y-3 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
            <div
                key={i}
                className="h-4 bg-slate-200 rounded"
                style={{ width: `${Math.max(60, Math.random() * 90)}%` }} // Random natural widths
            ></div>
        ))}
    </div>
);

// --- State Management ---
const initialState = {
    concept: '',
    status: 'IDLE', // IDLE, LOADING, SUCCESS, ERROR, FINAL
    version: 1,
    finalizedAt: null,
    data: {
        definition: '',
        analogy: '',
        vernacular: '',
        visualPrompt: '',
        source: null,
        curriculumFound: false
    },
    error: null,
    isLoading: false
};

const decoderReducer = (state, action) => {
    switch (action.type) {
        case 'SET_CONCEPT':
            return { ...state, concept: action.payload };
        case 'RESET':
            return {
                ...initialState,
                concept: state.concept,
                version: state.status === 'FINAL' ? state.version + 1 : state.version
            };
        case 'SET_LOADING':
            return {
                ...state,
                isLoading: true,
                status: 'LOADING',
                error: null
            };
        case 'SET_SUCCESS':
            return {
                ...state,
                isLoading: false,
                status: 'SUCCESS',
                data: action.payload,
                error: null
            };
        case 'SET_ERROR':
            return {
                ...state,
                isLoading: false,
                status: 'ERROR',
                error: action.payload
            };
        case 'FINALIZE':
            return {
                ...state,
                status: 'FINAL',
                finalizedAt: Date.now(),
                isLoading: false
            };
        default:
            return state;
    }
};

// --- Sub-Components ---
const Quadrant = ({ title, icon: Icon, children, onClick, className = "" }) => (
    <div
        onClick={onClick}
        className={`p-4 border border-slate-200 rounded-xl bg-white shadow-sm flex flex-col h-full transition-all duration-200 hover:shadow-md hover:scale-[1.01] cursor-pointer group relative ${className}`}
    >
        <div className="flex items-center gap-2 mb-3 text-slate-500 uppercase tracking-widest text-xs font-bold border-b border-slate-100 pb-2">
            <Icon size={14} />
            {title}
        </div>

        {/* Helper Icon */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
            <Maximize2 size={16} />
        </div>

        <div className="flex-1 overflow-y-auto text-sm text-slate-700 leading-relaxed theme-scroll">
            {children}
        </div>
    </div>
);

// Focused Overlay Component
const QuadrantFocusOverlay = ({ title, icon: Icon, content, onClose, theme = 'slate' }) => {
    // Theme configurations for "Professional" presentation
    const themes = {
        slate: 'bg-slate-50 border-slate-900 text-slate-900',
        blue: 'bg-blue-50 border-blue-600 text-blue-900',
        orange: 'bg-orange-50 border-orange-600 text-slate-900',
        dark: 'bg-slate-900 border-slate-700 text-slate-100',
    };
    const activeTheme = themes[theme] || themes.slate;

    return (
        <div className="fixed inset-0 z-[60] bg-white/90 backdrop-blur-md flex items-center justify-center p-4 md:p-12 transition-opacity duration-200">
            <div className={`w-full max-w-5xl h-[85vh] rounded-2xl shadow-2xl border-4 flex flex-col overflow-hidden relative ${activeTheme}`}>

                {/* Header */}
                <div className="p-6 border-b border-black/10 flex justify-between items-center shrink-0">
                    <h2 className="text-3xl font-bold flex items-center gap-3">
                        <Icon size={32} />
                        {title}
                    </h2>
                    <button
                        onClick={(e) => { e.stopPropagation(); onClose(); }}
                        className="p-2 hover:bg-black/10 rounded-full transition-colors"
                    >
                        <X size={32} />
                    </button>
                </div>

                {/* Content - Large Typography for Classroom */}
                <div className="flex-1 p-8 md:p-12 overflow-y-auto">
                    <div className="text-2xl md:text-4xl leading-relaxed font-medium font-serif whitespace-pre-wrap max-w-4xl mx-auto">
                        {content}
                    </div>
                </div>

                {/* Footer Hint */}
                <div className="p-4 bg-black/5 text-center text-sm font-mono opacity-60">
                    Protip: Use this view to present to the class
                </div>
            </div>
        </div>
    );
};

// --- Main Container ---
const ConceptDecoder = () => {
    const [state, dispatch] = useReducer(decoderReducer, initialState);
    const { context } = useAppContext();

    // Sprint 1: Local State & Progressive Disclosure
    const [topic, setTopic] = useState('');
    const [localGrade, setLocalGrade] = useState(context.grade || ''); // Default to context, but allow override
    const [focusedQuadrant, setFocusedQuadrant] = useState(null); // Added for Focus Mode

    // Logic: "Impossible-to-break flow"
    const isTopicEntered = topic.trim().length > 1;
    const isGradeSelected = localGrade && !isNaN(parseInt(localGrade));
    // Modified: Button valid if topic+grade set (loading handled separately for visual state)
    const canSubmit = isTopicEntered && isGradeSelected;

    const handleDecode = async (e) => {
        e.preventDefault();

        if (!canSubmit || state.isLoading) return; // Prevent double-submit

        dispatch({ type: 'SET_LOADING' });
        dispatch({ type: 'SET_CONCEPT', payload: topic });

        try {
            const result = await api.explainConcept({
                concept: topic,
                grade: parseInt(localGrade),
                language: context.language || 'English',
                curriculumType: (context.board || 'NCERT').toLowerCase()
            });

            if (result.success) {
                const responseData = result.data;
                const responseText = responseData.response || '';
                const sections = responseText.split('\n\n');

                dispatch({
                    type: 'SET_SUCCESS',
                    payload: {
                        definition: sections[0] || responseText.substring(0, 200),
                        analogy: sections[1] || responseText.substring(200, 400),
                        vernacular: sections[2] || responseText.substring(400, 600),
                        visualPrompt: `Visual representation of: ${topic}`,
                        generatedImage: responseData.image_data?.image_url, // Capture generated image
                        source: responseData.source,
                        curriculumFound: responseData.curriculum_found
                    }
                });
            } else {
                dispatch({
                    type: 'SET_ERROR',
                    payload: typeof result.error === 'string' ? result.error : JSON.stringify(result.error)
                });
            }
        } catch (err) {
            console.error('Unexpected error:', err);
            if (err.response?.data) {
                console.error("🛑 BACKEND VALIDATION FAILURE:", JSON.stringify(err.response.data, null, 2));
            }
            dispatch({
                type: 'SET_ERROR',
                payload: err.message || 'An unexpected error occurred'
            });
        }
    };

    const handleExport = () => {
        const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sahayak-concept-${state.concept || 'export'}.json`;
        a.click();
    };

    // Helper to generate Grade options (Restricted 5-10 as per request)
    const gradeOptions = [5, 6, 7, 8, 9, 10];
    const isFinalized = state.status === 'FINAL';

    return (
        <div className="h-full flex flex-col bg-slate-50 font-sans overflow-hidden">
            {/* --- SPRINT 1: FAIL-SAFE ENTRY EXPERIENCE --- */}
            <div className="bg-white border-b border-slate-200 shadow-sm z-10 p-6">
                <div className="max-w-4xl mx-auto space-y-6">

                    {/* Header */}
                    <div className="flex items-center gap-2 mb-2">
                        <BrainCircuit className="text-purple-600" size={24} />
                        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Concept Decoder</h1>
                    </div>

                    {/* Step 1: Input Panel (Large & Clear) */}
                    <div className={`relative group transition-opacity duration-300 ${state.isLoading ? 'opacity-50' : 'opacity-100'}`}>
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                            {/* Mic Icon (Visual Only) */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mic"><path d="M12 2a3 3 0 0 0-3 3v7a3 0 0 0 6 0V5a3 0 0 0-3-3Z" /><path d="M19 10v2a7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
                        </div>
                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            disabled={state.isLoading}
                            placeholder="What do you want to explain today? (e.g. Gravity)"
                            className="w-full pl-12 pr-4 py-4 text-lg bg-slate-100 border-2 border-transparent focus:bg-white focus:border-purple-500 rounded-xl transition-all outline-none font-medium placeholder-slate-400 text-slate-900 shadow-inner"
                        />
                    </div>

                    {/* Step 2: Progressive Disclosure Container */}
                    <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isTopicEntered ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="flex items-center gap-4">

                            {/* Hidden Grade Selector */}
                            <div className={`flex-1 transition-opacity duration-300 ${state.isLoading ? 'opacity-50 pointer-events-none' : ''}`}>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                                    Target Grade
                                </label>
                                <select
                                    value={localGrade}
                                    onChange={(e) => setLocalGrade(e.target.value)}
                                    disabled={state.isLoading}
                                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-slate-700 focus:ring-2 focus:ring-purple-200 outline-none font-medium appearance-none"
                                >
                                    <option value="" disabled>Select Grade...</option>
                                    {gradeOptions.map(g => (
                                        <option key={g} value={g}>Grade {g}</option>
                                    ))}
                                </select>
                            </div>

                            {/* CTA Button (Optimistic State) */}
                            <div className="flex-none pt-5">
                                <button
                                    onClick={handleDecode}
                                    disabled={!canSubmit || state.isLoading}
                                    className={`
                                        flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all transform active:scale-95 min-w-[160px] justify-center
                                        ${(!canSubmit || state.isLoading)
                                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                            : 'bg-black text-white hover:bg-slate-800 shadow-lg hover:shadow-xl cursor-pointer'}
                                    `}
                                >
                                    {state.isLoading ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            <span>Thinking...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Explain This</span>
                                            <Send size={18} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Content Area (Existing Logic) */}
            <div className="flex-1 p-6 flex flex-col overflow-hidden max-w-7xl mx-auto w-full relative">

                {/* GLOBAL FOCUSED VIEW OVERLAY */}
                {focusedQuadrant && (
                    <QuadrantFocusOverlay
                        title={focusedQuadrant.title}
                        icon={focusedQuadrant.icon}
                        content={focusedQuadrant.content}
                        theme={focusedQuadrant.theme}
                        onClose={() => setFocusedQuadrant(null)}
                    />
                )}

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 grid-rows-2 gap-4 overflow-hidden">

                    {/* Error Display */}
                    {state.error && (
                        <div className="col-span-full bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-center gap-3">
                            <AlertCircle className="text-red-500" size={24} />
                            <div>
                                <p className="font-bold text-red-900">Error</p>
                                <p className="text-sm text-red-700">{state.error}</p>
                            </div>
                        </div>
                    )}

                    {/* Q1: Formal Definition */}
                    <Quadrant
                        title="Formal Definition"
                        icon={BookOpen}
                        className="border-l-4 border-l-slate-400"
                        onClick={() => state.data.definition && setFocusedQuadrant({
                            title: "Formal Definition",
                            icon: BookOpen,
                            content: state.data.definition,
                            theme: 'slate'
                        })}
                    >
                        {state.isLoading ? (
                            <TextSkeleton lines={4} />
                        ) : state.data.definition ? (
                            <>
                                {state.data.curriculumFound && (
                                    <div className="mb-2 px-2 py-1 bg-emerald-100 text-emerald-800 text-xs rounded inline-block font-semibold tracking-wide">
                                        ✓ {context.board?.toUpperCase() || 'NCERT'} ALIGNED
                                    </div>
                                )}
                                <p className="whitespace-pre-wrap text-slate-800 leading-relaxed font-serif text-[15px]">
                                    {state.data.definition}
                                </p>
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300">
                                <BookOpen size={32} className="mb-2 opacity-20" />
                                <span className="text-sm">Academic definition...</span>
                            </div>
                        )}
                    </Quadrant>

                    {/* Q2: Village Analogy (Primary Focus) */}
                    <Quadrant
                        title="Village Analogy"
                        icon={BrainCircuit}
                        className="border-2 border-blue-500 bg-blue-50/30 shadow-md relative"
                        onClick={() => state.data.analogy && setFocusedQuadrant({
                            title: "Village Analogy",
                            icon: BrainCircuit,
                            content: state.data.analogy,
                            theme: 'blue'
                        })}
                    >
                        {state.isLoading ? (
                            <TextSkeleton lines={5} className="bg-blue-100/50 rounded-lg p-2" />
                        ) : state.data.analogy ? (
                            <div className="prose prose-sm text-blue-900">
                                <p className="whitespace-pre-wrap font-medium leading-relaxed">
                                    {state.data.analogy}
                                </p>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-blue-300">
                                <BrainCircuit size={48} className="mb-2 opacity-50" />
                                <span className="text-sm font-medium">✨ Analogy Magic</span>
                            </div>
                        )}
                        {/* "Primary Focus" Badge */}
                        <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded-bl-lg">
                            Key Concept
                        </div>
                    </Quadrant>

                    {/* Q3: Vernacular Bridge */}
                    <Quadrant
                        title="Vernacular Bridge"
                        icon={Languages}
                        className="bg-orange-50/50 border-orange-100"
                        onClick={() => state.data.vernacular && setFocusedQuadrant({
                            title: `Vernacular (${context.language || 'Local'})`,
                            icon: Languages,
                            content: state.data.vernacular,
                            theme: 'orange'
                        })}
                    >
                        {state.isLoading ? (
                            <TextSkeleton lines={3} />
                        ) : state.data.vernacular ? (
                            <div className="space-y-2">
                                <span className="inline-block px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold uppercase rounded-full">
                                    {context.language || 'Local Language'}
                                </span>
                                <p className="whitespace-pre-wrap text-lg md:text-xl text-slate-800 leading-snug font-medium">
                                    {state.data.vernacular}
                                </p>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-orange-200">
                                <Languages size={32} className="mb-2 opacity-40" />
                                <span className="text-sm">Local context...</span>
                            </div>
                        )}
                    </Quadrant>

                    {/* Q4: Teacher Tip / Visual Anchor */}
                    <Quadrant
                        title="Teacher Tip & Visual"
                        icon={ImageIcon}
                        className="bg-slate-800 text-slate-200 border-slate-700"
                        onClick={() => state.data.visualPrompt && setFocusedQuadrant({
                            title: "Teacher instruction",
                            icon: ImageIcon,
                            content: state.data.visualPrompt,
                            theme: 'dark'
                        })}
                    >
                        {state.isLoading ? (
                            <div className="animate-pulse flex gap-2 opacity-20">
                                <div className="h-12 w-12 bg-white rounded"></div>
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 bg-white rounded w-full"></div>
                                    <div className="h-3 bg-white rounded w-3/4"></div>
                                </div>
                            </div>
                        ) : (state.data.generatedImage || state.data.visualPrompt) ? (
                            <div className="space-y-3 h-full flex flex-col">
                                {state.data.generatedImage ? (
                                    <div className="relative flex-1 rounded-lg overflow-hidden border border-slate-600 bg-black/50 group/image">
                                        <img
                                            src={state.data.generatedImage}
                                            alt="AI Generated Explanation"
                                            className="w-full h-full object-contain"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 group-hover/image:opacity-100 transition-opacity">
                                            <span className="text-[10px] text-white/80 font-mono">DALL-E Generated</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start gap-3">
                                        <div className="bg-slate-700 p-2 rounded text-slate-300">
                                            <ImageIcon size={16} />
                                        </div>
                                        <div>
                                            <span className="block text-[10px] uppercase text-slate-400 font-bold mb-1">Blackboard Drawing Idea</span>
                                            <p className="text-sm text-slate-300 italic leading-relaxed">
                                                "{state.data.visualPrompt}"
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold pt-2 border-t border-slate-700 shrink-0">
                                    {state.data.generatedImage ? 'Visual Aid' : 'Actionable Instruction'}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-600">
                                <ImageIcon size={32} className="mb-2 opacity-20" />
                                <span className="text-sm">Visual concepts...</span>
                            </div>
                        )}
                    </Quadrant>

                </div>

                {/* Finalize Bar - Only show when data exists */}
                {state.data.definition && !state.isLoading && (
                    <div className="mt-4">
                        <ConceptFinalizeBar
                            status={state.status}
                            dispatch={dispatch}
                            onExport={handleExport}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConceptDecoder;

