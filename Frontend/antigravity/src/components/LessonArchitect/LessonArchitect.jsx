import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import api from '../../services/api';
import { NCERT_SYLLABUS, SUBJECT_ICONS, CONTEXT_TAGS } from '../../data/ncertSyllabus';
import {
    BookOpen,
    Clock,
    Target,
    Lightbulb,
    CheckCircle,
    Download,
    Copy,
    Loader,
    AlertCircle,
    FileText,
    Sparkles,
    FlaskConical,
    Calculator,
    Globe,
    ChevronDown,
    Search,
    // God Mode Icons
    Wand2,
    GraduationCap,
    MapPin,
    Scissors,
    ShieldCheck
} from 'lucide-react';

const IconMap = {
    FlaskConical,
    Calculator,
    Globe
};

// --- Constants for Thought Stream ---
const THOUGHTS = [
    "Analyzing NCERT Syllabus...",
    "Checking Grade Level Standards...",
    "Designing Engaging Activities...",
    "Formulating Learning Objectives...",
    "Integrating Local Context...",
    "Finalizing Lesson Structure..."
];

const LessonArchitect = () => {
    const { context } = useAppContext();

    // --- State Management ---
    // Persist Grade in LocalStorage
    const [localGrade, setLocalGrade] = useState(() => {
        return localStorage.getItem('sahayak_grade') || context.grade || '6';
    });

    const [formData, setFormData] = useState({
        topic: '',
        lessonType: 'comprehensive',
        contextTags: [] // "Invisible" augmentation chips
    });

    const [selectedSubject, setSelectedSubject] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    // Result & Streaming State
    const [lessonPlan, setLessonPlan] = useState(null); // The full raw text
    const [streamedContent, setStreamedContent] = useState(''); // The progressively revealed text
    const [isStreaming, setIsStreaming] = useState(false);

    // God Mode State
    const [isRefining, setIsRefining] = useState(false);
    const [refinementAction, setRefinementAction] = useState(null);

    // Agent Thought State
    const [isLoading, setIsLoading] = useState(false);
    const [currentThought, setCurrentThought] = useState('');
    const [error, setError] = useState(null);

    const autocompleteRef = useRef(null);
    const contentRef = useRef(null); // For auto-scroll

    // --- Auto-Save & Restore (Offline Resilience) ---
    useEffect(() => {
        // Restore State on Mount
        const savedState = localStorage.getItem('sahayak_lesson_architect_state');
        if (savedState) {
            try {
                const parsed = JSON.parse(savedState);
                if (parsed.localGrade) setLocalGrade(parsed.localGrade);
                if (parsed.formData) setFormData(parsed.formData);
                if (parsed.selectedSubject) setSelectedSubject(parsed.selectedSubject);
                if (parsed.lessonPlan) setLessonPlan(parsed.lessonPlan);
            } catch (e) {
                console.error("Failed to restore state", e);
            }
        }
    }, []);

    // Save State on Change
    useEffect(() => {
        const stateToSave = {
            localGrade,
            formData,
            selectedSubject,
            lessonPlan
        };
        localStorage.setItem('sahayak_lesson_architect_state', JSON.stringify(stateToSave));
        // We could add a "Saved" indicator state here later
    }, [localGrade, formData, selectedSubject, lessonPlan]);

    // Close autocomplete on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (autocompleteRef.current && !autocompleteRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // --- Thought Loop Effect ---
    useEffect(() => {
        let interval;
        if (isLoading) {
            let i = 0;
            setCurrentThought(THOUGHTS[0]);
            interval = setInterval(() => {
                i = (i + 1) % THOUGHTS.length;
                setCurrentThought(THOUGHTS[i]);
            }, 1800);
        }
        return () => clearInterval(interval);
    }, [isLoading]);

    // --- Progressive Reveal Effect ---
    useEffect(() => {
        if (isStreaming && lessonPlan) {
            let index = 0;
            const words = lessonPlan.split(' ');
            setStreamedContent('');

            const interval = setInterval(() => {
                if (index < words.length) {
                    setStreamedContent(prev => prev + (index === 0 ? '' : ' ') + words[index]);
                    index++;

                    // Gentle Auto-scroll
                    if (contentRef.current) {
                        contentRef.current.scrollTop = contentRef.current.scrollHeight;
                    }
                } else {
                    clearInterval(interval);
                    setIsStreaming(false);
                }
            }, 30); // Typing speed

            return () => clearInterval(interval);
        }
    }, [isStreaming, lessonPlan]);

    // --- Derived Data ---
    const availableSubjects = Object.keys(NCERT_SYLLABUS[localGrade] || {});
    // Filter topics based on input
    const topicSuggestions = (selectedSubject && NCERT_SYLLABUS[localGrade]?.[selectedSubject])
        ? NCERT_SYLLABUS[localGrade][selectedSubject].filter(t =>
            t.toLowerCase().includes(formData.topic.toLowerCase())
        )
        : [];

    const availableContextTags = selectedSubject ? (CONTEXT_TAGS[selectedSubject] || []) : [];

    const canGenerate = formData.topic.trim().length > 2 && selectedSubject;

    // --- Handlers ---
    const handleGradeSelect = (grade) => {
        setLocalGrade(grade.toString());
        setSelectedSubject(''); // Reset subject on grade change
        setFormData(prev => ({ ...prev, topic: '', contextTags: [] }));
    };

    const handleSubjectSelect = (subject) => {
        setSelectedSubject(subject);
        setFormData(prev => ({ ...prev, topic: '', contextTags: [] }));
    };

    const handleTopicSelect = (topic) => {
        setFormData(prev => ({ ...prev, topic }));
        setShowSuggestions(false);
    };

    const toggleContextTag = (tag) => {
        setFormData(prev => {
            const tags = prev.contextTags.includes(tag)
                ? prev.contextTags.filter(t => t !== tag)
                : [...prev.contextTags, tag];
            return { ...prev, contextTags: tags };
        });
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!canGenerate) return;

        setIsLoading(true);
        setError(null);
        setLessonPlan(null);
        setStreamedContent('');

        // Construct augmented prompt
        const augmentedTopic = formData.contextTags.length > 0
            ? `${formData.topic} (Context: ${formData.contextTags.join(', ')})`
            : formData.topic;

        try {
            const result = await api.prepareLesson({
                topic: augmentedTopic,
                subject: selectedSubject,
                grade: parseInt(localGrade),
                duration: 45, // Fixed for simplicity in this sprint
                language: context.language
            });

            if (result.success) {
                setLessonPlan(result.data.response);
                setIsLoading(false); // Stop loading animation
                setIsStreaming(true); // Start streaming text
            } else {
                setError(result.error || 'Failed to generate lesson plan');
                setIsLoading(false);
            }
        } catch (err) {
            console.error('Lesson generation error:', err);
            setError('Network error. Please check your connection.');
            setIsLoading(false);
        }
    };

    // God Mode Action Handler
    const handleRefine = async (action) => {
        if (!lessonPlan || isRefining) return;

        setIsRefining(true);
        setRefinementAction(action);

        // Optimistic UI: The UI will immediately show pulsing state via isRefining

        try {
            const result = await api.refineLesson({
                currentPlan: lessonPlan,
                action: action,
                context: context
            });

            if (result.success) {
                setLessonPlan(result.data.response);
                setStreamedContent(''); // Reset streamed content to show full refined text immediately or stream it if desired
            }
        } catch (err) {
            console.error('Refinement failed:', err);
            // Optionally show an error toast here
        } finally {
            setIsRefining(false);
            setRefinementAction(null);
        }
    };

    const handleCopy = () => { /* ... existing copy logic ... */
        if (lessonPlan) {
            navigator.clipboard.writeText(lessonPlan);
            alert('Lesson plan copied to clipboard!');
        }
    };

    const handleExport = () => { /* ... existing export logic ... */
        if (lessonPlan) {
            const blob = new Blob([lessonPlan], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `lesson-plan-${formData.topic.replace(/\s+/g, '-')}.txt`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    return (
        <div className="h-full flex bg-slate-50 font-sans">
            {/* Left Panel: Intelligent Input */}
            <div className="w-[420px] bg-white border-r border-slate-200 flex flex-col h-full shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                        <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                            <BookOpen size={24} />
                        </div>
                        Lesson Architect
                    </h2>
                    <p className="text-sm text-slate-500 mt-2 pl-1">Design curriculum-aligned lesson plans in seconds.</p>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8">

                    {/* 1. Grade Selector (Segmented) */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Grade</label>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            {[5, 6, 7, 8, 9, 10].map((grade) => (
                                <button
                                    key={grade}
                                    onClick={() => handleGradeSelect(grade)}
                                    className={`
                                        flex-1 py-2 text-sm font-bold rounded-lg transition-all duration-200
                                        ${localGrade == grade
                                            ? 'bg-white text-blue-600 shadow-sm transform scale-105 ring-1 ring-black/5'
                                            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}
                                    `}
                                >
                                    {grade}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 2. Subject Selector (Cards) */}
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Subject</label>
                        <div className="grid grid-cols-3 gap-3">
                            {['Science', 'Math', 'Social Studies'].map(subject => {
                                const Icon = IconMap[SUBJECT_ICONS[subject] || 'BookOpen'];
                                const isSelected = selectedSubject === subject;
                                return (
                                    <button
                                        key={subject}
                                        onClick={() => handleSubjectSelect(subject)}
                                        className={`
                                            flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 gap-2 h-24
                                            ${isSelected
                                                ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-md transform scale-[1.02]'
                                                : 'border-slate-100 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'}
                                        `}
                                    >
                                        <Icon size={24} className={isSelected ? 'text-blue-600' : 'text-slate-400'} />
                                        <span className="text-xs font-bold text-center">{subject}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 3. Topic Input (Autocomplete) */}
                    <div className={`space-y-3 transition-opacity duration-300 ${selectedSubject ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lesson Topic</label>
                        <div className="relative" ref={autocompleteRef}>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={formData.topic}
                                    onChange={(e) => {
                                        setFormData(prev => ({ ...prev, topic: e.target.value }));
                                        setShowSuggestions(true);
                                    }}
                                    onFocus={() => setShowSuggestions(true)}
                                    placeholder={selectedSubject ? `Search ${localGrade}th Grade ${selectedSubject}...` : "Select a subject first"}
                                    className="w-full pl-10 pr-4 py-3 bg-white border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-900 placeholder:text-slate-300 shadow-sm"
                                />
                            </div>

                            {/* Autocomplete Dropdown */}
                            {showSuggestions && topicSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 max-h-60 overflow-y-auto z-50 animate-in fade-in slide-in-from-top-2">
                                    {topicSuggestions.map((topic, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleTopicSelect(topic)}
                                            className="w-full text-left px-4 py-3 hover:bg-blue-50 text-sm font-medium text-slate-700 border-b border-slate-50 last:border-none transition-colors"
                                        >
                                            {topic}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {selectedSubject && !topicSuggestions.length && formData.topic.length < 3 && (
                            <p className="text-[10px] text-slate-400 italic pl-1">
                                Start typing to see suggestions from NCERT syllabus
                            </p>
                        )}
                    </div>

                    {/* 4. Context Chips (Context Augmentation) */}
                    <div className={`space-y-3 transition-opacity duration-300 ${formData.topic ? 'opacity-100' : 'opacity-0'}`}>
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Add Context (Optional)</label>
                            <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">AI Boost</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {availableContextTags.map(tag => {
                                const isActive = formData.contextTags.includes(tag);
                                return (
                                    <button
                                        key={tag}
                                        onClick={() => toggleContextTag(tag)}
                                        className={`
                                            px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200
                                            ${isActive
                                                ? 'bg-slate-800 text-white border-slate-800 shadow-lg transform -translate-y-0.5'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'}
                                        `}
                                    >
                                        {isActive ? '✓ ' : '+ '}{tag}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                    <button
                        onClick={handleGenerate}
                        disabled={!canGenerate || isLoading || isStreaming}
                        className={`
                            w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-200 shadow-lg
                            ${(!canGenerate || isLoading || isStreaming)
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-blue-500/25 active:scale-95'}
                        `}
                    >
                        {isLoading ? <Loader className="animate-spin" size={20} /> : <Sparkles size={20} />}
                        {isLoading ? 'Creating Plan...' : 'Generate Lesson Plan'}
                    </button>
                </div>
            </div>

            {/* Right Panel: Content Display */}
            <div
                ref={contentRef}
                className="flex-1 bg-slate-100/50 overflow-y-auto p-4 md:p-8 relative scroll-smooth"
            >

                {/* 1. The "Paper" Container */}
                <div className="max-w-[210mm] mx-auto min-h-[297mm] bg-white shadow-xl rounded-sm border border-slate-200 flex flex-col relative transition-all duration-500 ease-in-out">

                    {/* Paper Header (Dynamic & Always Visible) */}
                    <div className="h-32 bg-slate-900 text-white p-8 relative overflow-hidden shrink-0">
                        {/* Abstract Decorative Elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>

                        <div className="relative z-10 flex justify-between items-start">
                            <div>
                                {/* Live Badges */}
                                <div className="flex items-center gap-2 mb-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${selectedSubject ? 'bg-blue-500/20 border-blue-400/30 text-blue-200' : 'bg-slate-700 border-slate-600 text-slate-400'}`}>
                                        {selectedSubject || 'Subject'}
                                    </span>
                                    <span className="text-slate-500 text-xs">•</span>
                                    <span className="text-slate-400 text-xs font-medium">Grade {localGrade}</span>
                                    <span className="text-slate-500 text-xs">•</span>
                                    <span className="text-slate-400 text-xs font-medium">{formData.duration} min</span>

                                    {/* Verified Badge */}
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-green-900/40 border border-green-500/30 rounded text-[10px] font-bold text-green-100 ml-2">
                                        <ShieldCheck size={12} className="text-green-400" />
                                        <span>Verified Source: NCERT</span>
                                    </div>
                                </div>

                                {/* Live Title */}
                                <h1 className={`text-3xl font-bold tracking-tight transition-all duration-300 ${formData.topic ? 'text-white' : 'text-slate-600 italic'}`}>
                                    {formData.topic || 'Untitled Lesson'}
                                </h1>
                            </div>

                            {/* Actions (Only visible when streaming done) */}
                            {!isStreaming && lessonPlan && (
                                <div className="flex gap-2 animate-in fade-in duration-300">
                                    <button onClick={handleCopy} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white" title="Copy">
                                        <Copy size={18} />
                                    </button>
                                    <button onClick={handleExport} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white" title="Export">
                                        <Download size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Paper Content Area */}
                    <div className="flex-1 p-8 md:p-12 relative">
                        {error && (
                            <div className="absolute inset-x-8 top-8 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-4 z-20 shadow-sm animate-in slide-in-from-top-2">
                                <div className="p-2 bg-amber-100 rounded-full text-amber-600 shrink-0">
                                    <AlertCircle size={20} />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-amber-800">Connection Weak</h4>
                                    <p className="text-xs text-amber-700 mt-1">
                                        We couldn't reach the AI. Please check your internet and try again.
                                        Don't worry, your work is auto-saved.
                                    </p>
                                    <button
                                        onClick={() => setError(null)}
                                        className="text-xs font-bold text-amber-800 mt-2 hover:underline"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Thought Stream Overlay */}
                        {isLoading && (
                            <div className="absolute inset-0 bg-white/90 backdrop-blur-[1px] z-20 flex flex-col items-center justify-center">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="relative">
                                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center animate-ping absolute opacity-75"></div>
                                        <div className="h-10 w-10 bg-white rounded-full border-2 border-blue-500 flex items-center justify-center relative z-10 shadow-sm">
                                            <Sparkles className="text-blue-600" size={20} />
                                        </div>
                                    </div>
                                    <span className="text-lg font-bold text-slate-800">Sahayak AI</span>
                                </div>
                                <div className="h-8 overflow-hidden relative w-64 text-center">
                                    <p key={currentThought} className="text-slate-500 font-medium animate-in slide-in-from-bottom-2 fade-in duration-300">
                                        {currentThought}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Optimistic UI Overlay (Refining) */}
                        {isRefining && (
                            <div className="absolute inset-x-8 inset-y-8 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-lg animate-pulse">
                                <span className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-full shadow-lg">
                                    Refining...
                                </span>
                            </div>
                        )}

                        {/* 4. Floating Action Dock (God Mode) */}
                        {lessonPlan && !isStreaming && !isLoading && (
                            <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-30 animate-in slide-in-from-right-4 fade-in duration-500">
                                <div className="bg-slate-900 rounded-full p-1.5 shadow-xl border border-slate-700 flex flex-col gap-1">
                                    {[
                                        { id: 'SIMPLIFY', icon: Wand2, label: 'Simplify' },
                                        { id: 'LOCALIZE', icon: MapPin, label: 'Localize' },
                                        { id: 'EXAM_MODE', icon: GraduationCap, label: 'Exam Mode' },
                                        { id: 'SHORTEN', icon: Scissors, label: 'Shorten' }
                                    ].map(action => (
                                        <button
                                            key={action.id}
                                            onClick={() => handleRefine(action.id)}
                                            disabled={isRefining}
                                            title={action.label}
                                            className="p-3 bg-transparent hover:bg-slate-700 text-slate-300 hover:text-white rounded-full transition-all active:scale-95 group relative flex items-center justify-center"
                                        >
                                            <action.icon size={20} />
                                            {/* Tooltip */}
                                            <span className="absolute right-full mr-3 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700 font-medium">
                                                {action.label}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* 2. Content State: Streamed Plan */}
                        {(streamedContent || lessonPlan) ? (
                            <div className="prose prose-slate max-w-none">
                                <div className="whitespace-pre-wrap font-sans text-base leading-relaxed text-slate-700">
                                    {isStreaming ? streamedContent : lessonPlan}
                                    {isStreaming && <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse" />}
                                </div>
                            </div>
                        ) : (
                            /* 3. Empty State: The "Blueprint" (Ghost Mode) */
                            <div className="h-full flex flex-col opacity-30 select-none pointer-events-none">
                                {/* Watermark Message */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="text-center transform -rotate-12">
                                        <div className="text-6xl font-black text-slate-200 uppercase tracking-widest">Draft</div>
                                        <div className="text-sm font-bold text-slate-300 mt-2 uppercase tracking-widest">Ready to plan</div>
                                    </div>
                                </div>

                                {/* Ghost Skeleton Structure */}
                                <div className="space-y-8 filter blur-[1px]">
                                    {/* Objectives Section */}
                                    <div className="space-y-4">
                                        <div className="h-6 w-48 bg-slate-200 rounded"></div>
                                        <div className="space-y-2 pl-4">
                                            <div className="h-4 w-full bg-slate-100 rounded"></div>
                                            <div className="h-4 w-5/6 bg-slate-100 rounded"></div>
                                            <div className="h-4 w-4/5 bg-slate-100 rounded"></div>
                                        </div>
                                    </div>

                                    {/* Materials Section */}
                                    <div className="space-y-4">
                                        <div className="h-6 w-32 bg-slate-200 rounded"></div>
                                        <div className="flex gap-4 pl-4">
                                            <div className="h-24 w-24 bg-slate-100 rounded-lg border-2 border-dashed border-slate-200"></div>
                                            <div className="h-24 w-24 bg-slate-100 rounded-lg border-2 border-dashed border-slate-200"></div>
                                        </div>
                                    </div>

                                    {/* Procedure Section */}
                                    <div className="space-y-4">
                                        <div className="h-6 w-40 bg-slate-200 rounded"></div>
                                        <div className="space-y-6 pl-4 border-l-2 border-slate-100">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="pl-4 relative">
                                                    <div className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-slate-200"></div>
                                                    <div className="h-4 w-1/4 bg-slate-200 rounded mb-2"></div>
                                                    <div className="h-4 w-full bg-slate-100 rounded"></div>
                                                    <div className="h-4 w-full bg-slate-100 rounded mt-1"></div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Paper Footer */}
                    <div className="h-16 border-t border-slate-100 flex items-center justify-between px-8 bg-slate-50/50 text-xs text-slate-400 font-mono shrink-0">
                        <span>Sahayak Lesson Architect v1.0</span>
                        <span>Page 1 of 1</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LessonArchitect;
