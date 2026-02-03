import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { BookOpen, GraduationCap, CheckCircle, ChevronRight, ArrowRight } from 'lucide-react';

const LANGUAGES = [
    { id: 'English', label: 'English', icon: '🇬🇧', color: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' },
    { id: 'Hindi', label: 'हिंदी (Hindi)', icon: '🇮🇳', color: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100' },
    { id: 'Bengali', label: 'বাংলা (Bengali)', icon: '🇮🇳', color: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' },
    { id: 'Odia', label: 'ଓଡ଼ିଆ (Odia)', icon: '🇮🇳', color: 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100' },
    { id: 'Malayalam', label: 'മലയാളം (Malayalam)', icon: '🇮🇳', color: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100' },
];

const BOARDS = [
    { id: 'NCERT', label: 'NCERT', subLabel: 'National Standard', color: 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' },
    { id: 'CBSE', label: 'CBSE', subLabel: 'Central Board', color: 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100' },
    { id: 'ODISHA', label: 'Odisha Board', subLabel: 'State Syllabus', color: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100' },
    { id: 'WB', label: 'West Bengal', subLabel: 'State Syllabus', color: 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100' },
];

const GRADES = [
    { id: '5', label: 'Grade 5', tag: 'Transition Phase' },
    { id: '6', label: 'Grade 6', tag: 'Concept Building' },
    { id: '7', label: 'Grade 7', tag: 'Concept Building' },
    { id: '8', label: 'Grade 8', tag: 'High School Prep' },
    { id: '9', label: 'Grade 9', tag: 'Board Prep' },
    { id: '10', label: 'Grade 10', tag: 'Final Boards' },
];

const ContextConfigPanel = () => {
    const { context, updateContext, initializeSession } = useAppContext();
    const { board, grade, language } = context;

    const [step, setStep] = useState(0);

    useEffect(() => {
        if (language) setStep(1);
        if (board) setStep(2);
    }, [language, board]);

    const handleLanguageSelect = (selectedLanguage) => {
        updateContext('language', selectedLanguage);
        setStep(1);
    };

    const handleBoardSelect = (selectedBoard) => {
        updateContext('board', selectedBoard);
        setStep(2);
    };

    const handleGradeSelect = (selectedGrade) => {
        updateContext('grade', `Grade ${selectedGrade}`);
    };

    const handleInitialize = () => {
        if (language && board && grade) {
            initializeSession();
        }
    };

    const activeGradeId = grade ? grade.replace('Grade ', '') : '';
    const activeGradeMeta = GRADES.find(g => g.id === activeGradeId) || GRADES[0];
    const canProceed = language && board && grade;

    return (
        <div className="min-h-screen w-full relative flex flex-col">
            {/* Background Image with Overlay */}
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('/src/assets/sahayak1.jpg')" }}
            >
                {/* Dark overlay for text visibility */}
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/85 via-slate-800/80 to-slate-900/85 backdrop-blur-[2px]"></div>
            </div>

            {/* Content (relative to overlay) */}
            <div className="relative z-10 flex flex-col min-h-screen">

                {/* Header */}
                <div className="w-full px-6 py-4 border-b border-white/10 bg-black/30 backdrop-blur-md sticky top-0 z-50">
                    <div className="max-w-6xl mx-auto flex items-center gap-3">
                        <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-lg shadow-white/50"></div>
                        <span className="font-bold tracking-tight text-xl text-white drop-shadow-lg">SAHAYAK AI</span>
                        <span className="text-white/30 mx-2">•</span>
                        <span className="text-sm text-white/70 font-medium">Setup Wizard</span>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 w-full max-w-6xl mx-auto px-6 py-12 overflow-y-auto">

                    {/* Title */}
                    <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h1 className="text-5xl font-extrabold text-white mb-4 tracking-tight drop-shadow-2xl">
                            Configure Your Classroom
                        </h1>
                        <p className="text-lg text-white/90 max-w-2xl mx-auto leading-relaxed drop-shadow-lg">
                            Select your curriculum board and grade level to personalize AI-powered visual aids for your teaching needs.
                        </p>
                    </div>

                    {/* Step 1: Language Selection */}
                    <div className="mb-20 animate-in fade-in slide-in-from-bottom-6 duration-700">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-full bg-white text-slate-900 font-bold flex items-center justify-center text-lg shadow-lg">
                                1
                            </div>
                            <h2 className="text-2xl font-bold text-white drop-shadow-lg">Select Your Language</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                            {LANGUAGES.map((lang) => {
                                const isActive = language === lang.id;
                                return (
                                    <button
                                        key={lang.id}
                                        onClick={() => handleLanguageSelect(lang.id)}
                                        className={`relative p-8 rounded-2xl border-2 text-center transition-all duration-300 group ${isActive
                                            ? `${lang.color} shadow-xl scale-105 ring-4 ring-offset-2 ring-white/20`
                                            : 'bg-white/95 border-slate-200 hover:border-slate-300 hover:shadow-lg hover:scale-102'
                                            }`}
                                    >
                                        {isActive && (
                                            <div className="absolute -top-3 -right-3 bg-slate-900 text-white rounded-full p-2 shadow-lg animate-in zoom-in duration-300">
                                                <CheckCircle size={20} />
                                            </div>
                                        )}
                                        <div className="text-5xl mb-4">{lang.icon}</div>
                                        <div className="font-bold text-lg text-slate-900">{lang.label}</div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 2: Board Selection */}
                    <div className={`mb-20 transition-all duration-700 ease-out ${step >= 1
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-12 pointer-events-none h-0 overflow-hidden'
                        }`}>
                        <div className="flex items-center gap-3 mb-8">
                            <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-lg shadow-lg transition-all duration-500 ${step >= 1
                                ? 'bg-white text-slate-900 scale-100'
                                : 'bg-white/20 text-white/40 scale-90'
                                }`}>
                                2
                            </div>
                            <h2 className="text-2xl font-bold text-white drop-shadow-lg">Select Your Board</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {BOARDS.map((b) => {
                                const isActive = board === b.id;
                                return (
                                    <button
                                        key={b.id}
                                        onClick={() => handleBoardSelect(b.id)}
                                        className={`relative p-8 rounded-2xl border-2 text-left transition-all duration-300 group ${isActive
                                            ? `${b.color} shadow-xl scale-105 ring-4 ring-offset-2 ring-slate-900/10`
                                            : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg hover:scale-102'
                                            }`}
                                    >
                                        {isActive && (
                                            <div className="absolute -top-3 -right-3 bg-slate-900 text-white rounded-full p-2 shadow-lg animate-in zoom-in duration-300">
                                                <CheckCircle size={20} />
                                            </div>
                                        )}
                                        <BookOpen size={36} className={`mb-4 transition-colors ${isActive ? 'text-current' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                        <div className="font-bold text-xl mb-1 text-slate-900">{b.label}</div>
                                        <div className={`text-sm font-medium ${isActive ? 'text-current opacity-90' : 'text-slate-500'}`}>
                                            {b.subLabel}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Step 3: Grade Selection */}
                    <div className={`transition-all duration-700 ease-out ${step >= 2
                            ? 'opacity-100 translate-y-0'
                            : 'opacity-0 translate-y-12 pointer-events-none h-0 overflow-hidden'
                        }`}>
                        <div className="flex items-center gap-3 mb-8">
                            <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center text-lg shadow-lg transition-all duration-500 ${step >= 2
                                    ? 'bg-white text-slate-900 scale-100'
                                    : 'bg-white/20 text-white/40 scale-90'
                                }`}>
                                3
                            </div>
                            <h2 className="text-2xl font-bold text-white drop-shadow-lg">Select Grade Level</h2>
                        </div>

                        <div className="bg-white p-10 rounded-3xl border-2 border-slate-200 shadow-xl">
                            <div className="flex flex-col lg:flex-row gap-10 items-start">

                                {/* Grade Pills */}
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-6">
                                        Choose Your Grade
                                    </p>
                                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                                        {GRADES.map((g) => {
                                            const isActive = activeGradeId === g.id;
                                            return (
                                                <button
                                                    key={g.id}
                                                    onClick={() => handleGradeSelect(g.id)}
                                                    className={`aspect-square rounded-2xl font-bold text-2xl border-2 transition-all duration-300 flex items-center justify-center ${isActive
                                                        ? 'bg-slate-900 border-slate-900 text-white scale-110 shadow-2xl'
                                                        : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-400 hover:text-slate-700 hover:scale-105'
                                                        }`}
                                                >
                                                    {g.id}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="hidden lg:block w-px h-48 bg-slate-200"></div>

                                {/* Summary */}
                                <div className="lg:w-80">
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
                                        Configuration Summary
                                    </p>
                                    {activeGradeId ? (
                                        <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-500">
                                            <div className="flex items-center gap-3 text-3xl font-bold text-slate-900">
                                                <span>{board}</span>
                                                <ChevronRight size={24} className="text-slate-300" />
                                                <span>Grade {activeGradeId}</span>
                                            </div>
                                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 rounded-xl text-sm font-bold uppercase tracking-wide border-2 border-orange-200">
                                                <GraduationCap size={18} />
                                                {activeGradeMeta.tag}
                                            </div>
                                            <p className="text-sm text-slate-600 leading-relaxed pt-2">
                                                AI will generate visual aids optimized for <strong>{board}</strong> curriculum at <strong>{activeGradeMeta.tag}</strong> cognitive level.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="text-slate-400 italic py-8">
                                            Select a grade to see configuration details...
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Action Bar */}
                <div className={`sticky bottom-0 left-0 w-full p-6 bg-black/40 backdrop-blur-md border-t-2 border-white/10 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.5)] transition-all duration-500 z-40 ${canProceed ? 'translate-y-0' : 'translate-y-full'
                    }`}>
                    <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <p className="text-sm font-semibold text-white drop-shadow-lg">Ready to Launch?</p>
                            <p className="text-xs text-white/70">Click below to start generating visual aids</p>
                        </div>
                        <button
                            onClick={handleInitialize}
                            className="group bg-gradient-to-r from-white to-slate-100 hover:from-slate-100 hover:to-white text-slate-900 px-10 py-4 rounded-full font-bold text-lg shadow-2xl hover:shadow-white/20 hover:scale-105 transition-all flex items-center gap-3"
                        >
                            <span>Initialize Sahayak</span>
                            <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContextConfigPanel;
