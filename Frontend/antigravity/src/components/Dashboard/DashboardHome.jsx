import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { useFocusMode } from '../../hooks/useFocusMode';
import EnlargedOverlay from './EnlargedOverlay';

// Import Feature Components for Focus Mode
import ConceptDecoder from '../ConceptDecoder/ConceptDecoder';
import LessonArchitect from '../LessonArchitect/LessonArchitect';
import ExamFoundry from '../ExamFoundry/ExamFoundry';
import MultiGradeManager from '../MultiGradeManager/MultiGradeManager';

import {
    BookOpen,
    Lightbulb,
    FileText,
    Users,
    Activity,
    Wifi,
    WifiOff,
    ChevronRight,
    Lock,
    CheckCircle,
    Maximize2
} from 'lucide-react';

const DashboardHome = ({ onNavigate }) => {
    const { context } = useAppContext();
    const { board, grade, language, isOffline } = context;
    const { activeItem, openItem, closeItem } = useFocusMode();

    // Multilingual greetings
    const greetings = {
        'English': 'Welcome, Teacher',
        'Hindi': 'स्वागत है, शिक्षक',
        'Bengali': 'স্বাগতম, শিক্ষক',
        'Odia': 'ସ୍ୱାଗତ, ଶିକ୍ଷକ',
        'Malayalam': 'സ്വാഗതം, അധ്യാപകൻ',
    };

    const greeting = greetings[language] || greetings['English'];

    // Feature cards configuration with Content for Focus Mode
    const features = [
        {
            id: 'concept',
            title: 'Explain Concept',
            subtitle: 'Break down difficult topics',
            icon: Lightbulb,
            color: 'from-purple-500 to-purple-600',
            bgColor: 'bg-purple-50',
            borderColor: 'border-purple-200',
            hoverColor: 'hover:border-purple-400',
            isLocked: false,
            content: <ConceptDecoder />
        },
        {
            id: 'lesson',
            title: 'Teach Lesson',
            subtitle: 'Prepare today\'s lesson plan',
            icon: BookOpen,
            color: 'from-blue-500 to-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-200',
            hoverColor: 'hover:border-blue-400',
            isLocked: false,
            content: <LessonArchitect />
        },
        {
            id: 'exam',
            title: 'Create Exam',
            subtitle: 'Generate tests & worksheets',
            icon: FileText,
            color: 'from-emerald-500 to-emerald-600',
            bgColor: 'bg-emerald-50',
            borderColor: 'border-emerald-200',
            hoverColor: 'hover:border-emerald-400',
            isLocked: false,
            content: <ExamFoundry />
        },
        {
            id: 'multigrade',
            title: 'Multi-Grade View',
            subtitle: 'Manage multiple grades',
            icon: Users,
            color: 'from-orange-500 to-orange-600',
            bgColor: 'bg-orange-50',
            borderColor: 'border-orange-200',
            hoverColor: 'hover:border-orange-400',
            isLocked: false,
            content: <MultiGradeManager />
        },
        {
            id: 'transparency',
            title: 'System Transparency',
            subtitle: 'See how AI works',
            icon: Activity,
            color: 'from-slate-500 to-slate-600',
            bgColor: 'bg-slate-50',
            borderColor: 'border-slate-200',
            hoverColor: 'hover:border-slate-400',
            isLocked: true,
            content: <div className="p-10 text-center">System metrics dashboard coming soon...</div>
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50/50 p-6 font-inter">
            <div className="max-w-7xl mx-auto">

                {/* Header: Greeting & Context Summary */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{greeting}</h1>
                    <p className="text-slate-600 mb-6">Choose a tool to focus on.</p>

                    {/* Context Summary Card */}
                    <div className="bg-white rounded-xl border border-slate-200 px-6 py-4 shadow-sm flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Board</span>
                            <span className="text-sm font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">{board}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Grade</span>
                            <span className="text-sm font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">{grade}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Lang</span>
                            <span className="text-sm font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded">{language}</span>
                        </div>
                        <div className="flex items-center gap-2 ml-auto border-l pl-6 border-slate-100">
                            {isOffline ? (
                                <>
                                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                                    <WifiOff size={14} className="text-red-500" />
                                    <span className="text-xs font-bold text-red-600 uppercase tracking-wide">Offline</span>
                                </>
                            ) : (
                                <>
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    <Wifi size={14} className="text-emerald-500" />
                                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">Online</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Feature Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature) => {
                        const Icon = feature.icon;
                        const isLocked = feature.isLocked;

                        return (
                            <div
                                key={feature.id}
                                onClick={() => !isLocked && openItem(feature)}
                                className={`
                                    group relative p-6 rounded-2xl border-2 ${feature.borderColor} ${feature.bgColor} 
                                    ${isLocked
                                        ? 'opacity-60 cursor-not-allowed'
                                        : 'bg-white hover:border-slate-900 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-pointer'
                                    } 
                                    transition-all duration-200 text-left min-h-[200px] flex flex-col justify-between
                                `}
                            >
                                {/* Lock / Ready Badges */}
                                <div className="absolute top-4 right-4">
                                    {isLocked ? (
                                        <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-500 rounded text-[10px] font-bold uppercase tracking-wider">
                                            <Lock size={10} /> Soon
                                        </div>
                                    ) : (
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 px-2 py-1 bg-black text-white rounded text-[10px] font-bold uppercase tracking-wider">
                                            <Maximize2 size={10} /> Expand
                                        </div>
                                    )}
                                </div>

                                {/* Icon */}
                                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-sm`}>
                                    <Icon size={24} className="text-white" />
                                </div>

                                {/* Text */}
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 leading-tight mb-1">{feature.title}</h3>
                                    <p className="text-xs text-slate-500 font-medium">{feature.subtitle}</p>
                                </div>

                                {/* Bottom Indicator */}
                                {!isLocked && (
                                    <div className="mt-4 pt-4 border-t border-slate-100 flex items-center text-xs font-bold text-slate-400 group-hover:text-slate-900 transition-colors">
                                        Open Tool <ChevronRight size={14} className="ml-auto" />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Footer Hint */}
                <div className="mt-12 text-center pb-8">
                    <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">
                        Select a module to enter Focus Mode
                    </p>
                </div>

                {/* FOCUS MODE OVERLAY */}
                <EnlargedOverlay item={activeItem} onClose={closeItem} />

            </div>
        </div>
    );
};

export default DashboardHome;
