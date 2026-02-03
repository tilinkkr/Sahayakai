import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import api from '../../services/api';
import {
    Users,
    Plus,
    Minus,
    Lightbulb,
    Loader,
    AlertCircle,
    CheckCircle2,
    Clock,
    BookOpen,
    Target,
    Download,
    Copy
} from 'lucide-react';

const MultiGradeManager = () => {
    const { context } = useAppContext();
    const [selectedGrades, setSelectedGrades] = useState([parseInt(context.grade)]);
    const [subject, setSubject] = useState('');
    const [strategies, setStrategies] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const availableGrades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

    const toggleGrade = (grade) => {
        if (selectedGrades.includes(grade)) {
            if (selectedGrades.length > 1) {
                setSelectedGrades(selectedGrades.filter(g => g !== grade));
            }
        } else {
            setSelectedGrades([...selectedGrades, grade].sort((a, b) => a - b));
        }
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!subject.trim() || selectedGrades.length === 0) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await api.getMultiGradeStrategies({
                grades: selectedGrades,
                subject: subject,
                language: context.language
            });

            if (result.success) {
                setStrategies(result.data.response);
            } else {
                setError(result.error || 'Failed to generate strategies');
            }
        } catch (err) {
            console.error('Multi-grade strategies error:', err);
            setError('Network error. Please check your connection.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = () => {
        if (strategies) {
            navigator.clipboard.writeText(strategies);
            alert('Strategies copied to clipboard!');
        }
    };

    const handleExport = () => {
        if (strategies) {
            const blob = new Blob([strategies], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `multi-grade-strategies-${subject.replace(/\s+/g, '-')}.txt`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    return (
        <div className="h-full flex flex-col bg-gradient-to-br from-orange-50 via-white to-orange-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 p-6">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3 mb-2">
                        <Users className="text-orange-600" size={36} />
                        Multi-Grade Classroom Manager
                    </h2>
                    <p className="text-slate-600">Manage multiple grades simultaneously with smart strategies</p>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Configuration Panel */}
                    <div className="bg-white rounded-2xl border-2 border-slate-200 p-6 mb-6 shadow-sm">
                        <form onSubmit={handleGenerate} className="space-y-6">
                            {/* Grade Selector */}
                            <div>
                                <label className="block text-lg font-bold text-slate-900 mb-3">
                                    <Target size={20} className="inline mr-2" />
                                    Select Grades to Teach Together *
                                </label>
                                <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
                                    {availableGrades.map(grade => (
                                        <button
                                            key={grade}
                                            type="button"
                                            onClick={() => toggleGrade(grade)}
                                            className={`aspect-square rounded-lg font-bold text-lg transition-all ${selectedGrades.includes(grade)
                                                    ? 'bg-orange-600 text-white shadow-lg scale-105'
                                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                                }`}
                                        >
                                            {grade}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-sm text-slate-600 mt-2">
                                    Selected: {selectedGrades.length} grade{selectedGrades.length !== 1 ? 's' : ''}
                                    {selectedGrades.length > 0 && ` (${selectedGrades.join(', ')})`}
                                </p>
                            </div>

                            {/* Subject Input */}
                            <div>
                                <label className="block text-lg font-bold text-slate-900 mb-3">
                                    <BookOpen size={20} className="inline mr-2" />
                                    Subject *
                                </label>
                                <input
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="e.g., Mathematics, Science, English"
                                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-orange-500 focus:outline-none text-lg"
                                    required
                                />
                            </div>

                            {/* Context Display */}
                            <div className="flex items-center gap-6 p-4 bg-slate-50 rounded-lg">
                                <div className="text-sm text-slate-600">
                                    <strong>Board:</strong> {context.board}
                                </div>
                                <div className="text-sm text-slate-600">
                                    <strong>Language:</strong> {context.language}
                                </div>
                                <div className="text-sm text-slate-600">
                                    <strong>Classroom:</strong> Multi-Grade
                                </div>
                            </div>

                            {/* Generate Button */}
                            <button
                                type="submit"
                                disabled={isLoading || selectedGrades.length === 0}
                                className="w-full py-4 bg-gradient-to-r from-orange-600 to-orange-700 text-white font-bold text-lg rounded-lg hover:from-orange-700 hover:to-orange-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader className="animate-spin" size={24} />
                                        Generating Strategies...
                                    </>
                                ) : (
                                    <>
                                        <Lightbulb size={24} />
                                        Generate Multi-Grade Strategies
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
                            <AlertCircle className="text-red-500 flex-shrink-0" size={24} />
                            <div>
                                <p className="font-bold text-red-900">Error</p>
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Loading State */}
                    {isLoading && (
                        <div className="bg-white rounded-2xl border-2 border-slate-200 p-8 shadow-sm">
                            <div className="space-y-4">
                                <div className="h-8 bg-slate-200 rounded animate-pulse w-3/4"></div>
                                <div className="h-4 bg-slate-200 rounded animate-pulse w-full"></div>
                                <div className="h-4 bg-slate-200 rounded animate-pulse w-5/6"></div>
                                <div className="h-4 bg-slate-200 rounded animate-pulse w-full"></div>
                                <div className="h-4 bg-slate-200 rounded animate-pulse w-4/5"></div>
                            </div>
                        </div>
                    )}

                    {/* Strategies Display */}
                    {strategies && !isLoading && (
                        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-2xl font-bold flex items-center gap-2">
                                            <CheckCircle2 size={28} />
                                            Multi-Grade Teaching Strategies
                                        </h3>
                                        <p className="text-orange-100 mt-1">
                                            {subject} • Grades {selectedGrades.join(', ')} • {context.board}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleCopy}
                                            className="p-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                                            title="Copy to clipboard"
                                        >
                                            <Copy size={20} />
                                        </button>
                                        <button
                                            onClick={handleExport}
                                            className="p-3 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                                            title="Export as text"
                                        >
                                            <Download size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-8">
                                <div className="prose prose-slate max-w-none">
                                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
                                        {strategies}
                                    </pre>
                                </div>
                            </div>

                            {/* Footer Info */}
                            <div className="bg-slate-50 p-4 border-t border-slate-200">
                                <div className="flex items-center gap-6 text-sm text-slate-600">
                                    <div className="flex items-center gap-2">
                                        <Users size={16} />
                                        <span>{selectedGrades.length} Grades</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <BookOpen size={16} />
                                        <span>{subject}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} />
                                        <span>Generated just now</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!strategies && !isLoading && !error && (
                        <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center shadow-sm">
                            <Users className="mx-auto text-slate-300 mb-4" size={64} />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to Plan</h3>
                            <p className="text-slate-600 mb-4">
                                Select the grades you teach together and enter the subject
                            </p>
                            <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-800 rounded-lg text-sm">
                                <Lightbulb size={16} />
                                <span>Perfect for rural multi-grade classrooms</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MultiGradeManager;
