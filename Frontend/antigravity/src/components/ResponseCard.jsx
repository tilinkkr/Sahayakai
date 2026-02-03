import React from 'react';
import { BookOpen, FileText, Lightbulb, Image as ImageIcon, CheckCircle, Globe, Download } from 'lucide-react';

const ResponseCard = ({ type, title, content, language, source, timestamp, isOffline }) => {
    const [activeTab, setActiveTab] = React.useState(0);
    const isMultiGrade = typeof content === 'object' && Array.isArray(content);


    // Style config based on type
    const typeConfig = {
        concept: {
            icon: Lightbulb,
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200',
            label: 'Concept Explanation'
        },
        lesson: {
            icon: BookOpen,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-200',
            label: 'Lesson Plan'
        },
        worksheet: {
            icon: FileText,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50',
            border: 'border-emerald-200',
            label: 'Student Worksheet'
        },
        visual: {
            icon: ImageIcon,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
            border: 'border-purple-200',
            label: 'Visual Aid'
        }
    };

    const config = typeConfig[type] || typeConfig.concept;
    const Icon = config.icon;

    return (
        <div className={`w-full bg-white rounded-xl border ${config.border} shadow-sm overflow-hidden mb-6 animate-in fade-in slide-in-from-bottom-2 duration-500`}>
            {/* Header */}
            <div className={`px-6 py-4 border-b ${config.border} ${config.bg} flex items-center justify-between`}>
                <div className="flex items-center space-x-3">
                    <div className={`p-2 bg-white rounded-lg border ${config.border}`}>
                        <Icon size={20} className={config.color} />
                    </div>
                    <div>
                        <span className={`text-xs font-bold uppercase tracking-wider ${config.color}`}>
                            {config.label}
                        </span>
                        <h3 className="text-lg font-bold text-slate-800 leading-none mt-1">
                            {title}
                        </h3>
                    </div>
                </div>

                {/* Badges */}
                <div className="flex items-center space-x-2">
                    {isOffline && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
                            Offline Mode
                        </span>
                    )}
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200 shadow-sm">
                        <Globe size={12} className="mr-1" />
                        {language || 'English'}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-white shadow-sm">
                        {source || 'AI Generated'}
                    </span>
                </div>
            </div>

            {/* Content Body */}
            <div className="p-6">
                <div className="prose prose-slate max-w-none">
                    {isMultiGrade ? (
                        <div>
                            {/* Tabs */}
                            <div className="flex border-b border-slate-200 mb-4">
                                {content.map((item, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setActiveTab(idx)}
                                        className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === idx
                                                ? `border-${config.color.split('-')[1]}-500 ${config.color}`
                                                : 'border-transparent text-slate-500 hover:text-slate-700'
                                            }`}
                                    >
                                        Grade {item.grade}
                                    </button>
                                ))}
                            </div>
                            {/* Tab Content */}
                            <div className="text-slate-700 whitespace-pre-wrap leading-relaxed animate-in fade-in duration-3000">
                                {content[activeTab].text}
                            </div>
                        </div>
                    ) : (
                        <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                            {content}
                        </div>
                    )}
                </div>
            </div>

            {/* Footer Actions */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center">
                    <CheckCircle size={14} className="mr-1 text-emerald-500" />
                    <span>Verified Content</span>
                </div>
                <div className="flex space-x-4">
                    <button className="flex items-center hover:text-brand-600 transition-colors">
                        <Download size={14} className="mr-1" />
                        Export PDF
                    </button>
                    <span>{timestamp || 'Just now'}</span>
                </div>
            </div>
        </div>
    );
};

export default ResponseCard;
