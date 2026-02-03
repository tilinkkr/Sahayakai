import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import api from '../../services/api';
import { FileText, Printer, Download, Loader, AlertCircle, CheckCircle2 } from 'lucide-react';

const ExamFoundry = () => {
    const { context } = useAppContext();
    const [formData, setFormData] = useState({
        topic: '',
        questionType: 'mcq',
        count: 5,
        difficulty: 'medium'
    });
    const [questions, setQuestions] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showAnswers, setShowAnswers] = useState(false);

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!formData.topic.trim()) return;

        setIsLoading(true);
        setError(null);

        try {
            const result = await api.generateAssessment({
                topic: formData.topic,
                grade: parseInt(context.grade),
                questionType: formData.questionType,
                count: parseInt(formData.count),
                difficulty: formData.difficulty,
                language: context.language
            });

            if (result.success) {
                setQuestions(result.data.questions);
            } else {
                setError(result.error || 'Failed to generate assessment');
            }
        } catch (err) {
            setError('Network error. Please check your connection.');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrint = () => window.print();

    return (
        <div className="h-full flex bg-gradient-to-br from-emerald-50 via-white to-emerald-50">
            {/* Left: Config */}
            <div className="w-80 bg-white border-r border-slate-200 p-6">
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-6">
                    <FileText className="text-emerald-600" size={28} />
                    Exam Foundry
                </h2>

                <form onSubmit={handleGenerate} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Topic *</label>
                        <input
                            type="text"
                            value={formData.topic}
                            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                            placeholder="e.g., Cell Structure"
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-emerald-500 focus:outline-none"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Question Type</label>
                        <select
                            value={formData.questionType}
                            onChange={(e) => setFormData({ ...formData, questionType: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-lg focus:border-emerald-500 focus:outline-none"
                        >
                            <option value="mcq">Multiple Choice</option>
                            <option value="short_answer">Short Answer</option>
                            <option value="long_answer">Long Answer</option>
                            <option value="true_false">True/False</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Number of Questions: {formData.count}
                        </label>
                        <input
                            type="range"
                            min="1"
                            max="20"
                            value={formData.count}
                            onChange={(e) => setFormData({ ...formData, count: e.target.value })}
                            className="w-full accent-emerald-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Difficulty</label>
                        <div className="grid grid-cols-3 gap-2">
                            {['easy', 'medium', 'hard'].map(level => (
                                <button
                                    key={level}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, difficulty: level })}
                                    className={`py-2 rounded-lg font-semibold capitalize transition-colors ${formData.difficulty === level
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                        }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-bold rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isLoading ? <><Loader className="animate-spin" size={20} />Generating...</> : 'Generate Questions'}
                    </button>
                </form>

                {questions && (
                    <div className="mt-6 pt-6 border-t space-y-2">
                        <button onClick={() => setShowAnswers(!showAnswers)} className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold">
                            {showAnswers ? 'Hide' : 'Show'} Answers
                        </button>
                        <button onClick={handlePrint} className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2">
                            <Printer size={18} />Print
                        </button>
                    </div>
                )}
            </div>

            {/* Right: Preview */}
            <div className="flex-1 p-8 overflow-y-auto">
                {error && (
                    <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
                        <AlertCircle className="text-red-500" size={24} />
                        <div>
                            <p className="font-bold text-red-900">Error</p>
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    </div>
                )}

                {!questions && !isLoading && !error && (
                    <div className="h-full flex items-center justify-center text-center">
                        <div>
                            <FileText className="mx-auto text-slate-300 mb-4" size={64} />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to Generate</h3>
                            <p className="text-slate-600">Configure your assessment and click generate</p>
                        </div>
                    </div>
                )}

                {isLoading && (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="h-24 bg-slate-200 rounded animate-pulse"></div>
                        ))}
                    </div>
                )}

                {questions && !isLoading && (
                    <div className="bg-white rounded-2xl border-2 border-slate-200 p-8 shadow-sm max-w-4xl mx-auto">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">{formData.topic} Assessment</h3>
                                <p className="text-sm text-slate-600">Grade {context.grade} • {formData.count} Questions • {formData.difficulty}</p>
                            </div>
                            <CheckCircle2 className="text-emerald-500" size={32} />
                        </div>

                        <div className="prose prose-slate max-w-none">
                            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
                                {questions}
                            </pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExamFoundry;
