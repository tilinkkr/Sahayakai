import React, { memo, useMemo, useState } from 'react';
import { Volume2, VolumeX, AlertTriangle, RotateCcw, Check, Sparkles } from 'lucide-react';

// Configuration
const TIMELINE_START = 8;
const TIMELINE_END = 15;
const TOTAL_HOURS = TIMELINE_END - TIMELINE_START;
const ROW_HEIGHT_REM = 8; // 32 chars = 8rem

// Mock Data
const INITIAL_GRADES = [
    {
        id: 'g5',
        name: 'Grade 5',
        activities: [
            { id: 'c1', label: 'Morning Meeting', start: 8.0, duration: 0.5, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'c2', label: 'Science Lab', start: 8.5, duration: 1.5, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'c3', label: 'Music Implementation', start: 10.0, duration: 1.0, color: 'bg-purple-100', type: 'AUDIO' },
            { id: 'c4', label: 'Recess', start: 11.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'c5', label: 'Math Block', start: 11.5, duration: 1.5, color: 'bg-neutral-200', type: 'QUIET' },
            { id: 'c6', label: 'Lunch', start: 13.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'c7', label: 'Language Arts', start: 13.5, duration: 1.0, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'c8', label: 'Cleanup', start: 14.5, duration: 0.5, color: 'bg-neutral-300', type: 'STANDARD' },
        ]
    },
    {
        id: 'g6',
        name: 'Grade 6',
        activities: [
            { id: 'd1', label: 'Homeroom', start: 8.0, duration: 0.5, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'd2', label: 'Math - Algebra', start: 8.5, duration: 1.0, color: 'bg-neutral-200', type: 'QUIET' },
            { id: 'd3', label: 'Mid-Term Exam', start: 9.5, duration: 1.5, color: 'bg-red-50', type: 'QUIET' },
            { id: 'd4', label: 'Break', start: 11.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'd5', label: 'World History', start: 11.5, duration: 1.0, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'd6', label: 'Lunch', start: 12.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'd7', label: 'English Lit', start: 13.0, duration: 1.5, color: 'bg-stone-200', type: 'STANDARD' },
        ]
    },
    {
        id: 'g7',
        name: 'Grade 7',
        activities: [
            { id: 'e1', label: 'Homeroom', start: 8.0, duration: 0.5, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'e2', label: 'Biology', start: 8.5, duration: 1.5, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'e3', label: 'Geography', start: 10.0, duration: 1.0, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'e4', label: 'Break', start: 11.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'e5', label: 'Math', start: 11.5, duration: 1.0, color: 'bg-neutral-200', type: 'QUIET' },
            { id: 'e6', label: 'Lunch', start: 12.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'e7', label: 'Comp Sci', start: 13.0, duration: 1.5, color: 'bg-stone-200', type: 'STANDARD' },
        ]
    },
    {
        id: 'g8',
        name: 'Grade 8',
        activities: [
            { id: 'f1', label: 'Advisory', start: 8.0, duration: 0.5, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'f2', label: 'Civics', start: 8.5, duration: 1.0, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'f3', label: 'Break', start: 9.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'f4', label: 'Chemistry', start: 10.0, duration: 1.5, color: 'bg-stone-200', type: 'STANDARD' },
            { id: 'f5', label: 'Math', start: 11.5, duration: 1.0, color: 'bg-neutral-200', type: 'QUIET' },
            { id: 'f6', label: 'Lunch', start: 12.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'f7', label: 'Physical Ed', start: 13.0, duration: 1.5, color: 'bg-stone-200', type: 'AUDIO' },
        ]
    },
    {
        id: 'g9',
        name: 'Grade 9',
        activities: [
            { id: 'h1', label: 'Assembly', start: 8.0, duration: 1.0, color: 'bg-stone-200', type: 'AUDIO' },
            { id: 'h2', label: 'Physics', start: 9.0, duration: 1.5, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'h3', label: 'Break', start: 10.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'h4', label: 'Math', start: 11.0, duration: 1.5, color: 'bg-stone-200', type: 'QUIET' },
            { id: 'h5', label: 'Lunch', start: 12.5, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'h6', label: 'English', start: 13.0, duration: 1.5, color: 'bg-neutral-200', type: 'STANDARD' },
        ]
    },
    {
        id: 'g10',
        name: 'Grade 10',
        activities: [
            { id: 'k1', label: 'Assembly', start: 8.0, duration: 1.0, color: 'bg-stone-200', type: 'AUDIO' },
            { id: 'k2', label: 'Vocational', start: 9.0, duration: 2.0, color: 'bg-neutral-200', type: 'STANDARD' },
            { id: 'k3', label: 'Break', start: 11.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'k4', label: 'Math', start: 11.5, duration: 1.5, color: 'bg-stone-200', type: 'QUIET' },
            { id: 'k5', label: 'Lunch', start: 13.0, duration: 0.5, color: 'bg-zinc-300', type: 'STANDARD' },
            { id: 'k6', label: 'Literature', start: 13.5, duration: 1.0, color: 'bg-neutral-200', type: 'STANDARD' },
        ]
    }
];

// --- Memoized Components ---

const ActivityBlock = memo(({ activity }) => {
    const leftPercent = ((activity.start - TIMELINE_START) / TOTAL_HOURS) * 100;
    const widthPercent = (activity.duration / TOTAL_HOURS) * 100;

    return (
        <div
            className={`absolute top-2 bottom-2 ${activity.color} border border-white flex items-center justify-center p-1 overflow-hidden group transition-all duration-300 ${activity.type === 'AUDIO' ? 'hover:scale-[1.02] cursor-pointer' : ''}`}
            style={{
                left: `${leftPercent}%`,
                width: `${widthPercent}%`,
            }}
            title={`${activity.label} (${activity.type})`}
        >
            <div className="flex items-center gap-1 overflow-hidden">
                {activity.type === 'AUDIO' && <Volume2 size={10} className="text-purple-700 flex-shrink-0" />}
                {activity.type === 'QUIET' && <VolumeX size={10} className="text-slate-500 flex-shrink-0" />}
                <span className="text-xs font-semibold text-slate-700 truncate whitespace-nowrap cursor-default">
                    {activity.label}
                </span>
            </div>
        </div>
    );
});

const GradeRow = memo(({ grade, index }) => {
    return (
        <div
            className="flex w-full h-32 border-b border-black relative"
            id={`grade-row-${index}`}
        >
            {/* Label */}
            <div className="w-32 flex-shrink-0 flex items-center justify-center bg-white border-r border-black font-bold text-xl text-slate-800 relative z-10">
                {grade.name}
            </div>
            {/* Activities */}
            <div className="flex-1 relative bg-white overflow-hidden">
                {grade.activities.map((activity) => (
                    <ActivityBlock key={activity.id} activity={activity} />
                ))}
            </div>
        </div>
    );
});

// --- Main Component ---

const MultiGradeTimeline = () => {
    const [grades, setGrades] = useState(INITIAL_GRADES);
    const [history, setHistory] = useState([]);

    // Logic
    const handleResolve = (conflict) => {
        setHistory(prev => [...prev, grades]);
        setGrades(currentGrades => {
            return currentGrades.map((g, i) => {
                if (i !== conflict.gradeIndex && i !== conflict.gradeIndex + 1) return g;
                const newActivities = g.activities.map(act => {
                    const actStart = act.start;
                    const actEnd = act.start + act.duration;
                    const isOverlapping = (actStart < conflict.end && actEnd > conflict.start);
                    if (isOverlapping && act.type === 'AUDIO') {
                        return {
                            ...act,
                            label: `Silent ${act.label.split(' ')[0]}`,
                            color: 'bg-neutral-100',
                            type: 'QUIET'
                        };
                    }
                    return act;
                });
                return { ...g, activities: newActivities };
            });
        });
    };

    const handleUndo = () => {
        if (history.length === 0) return;
        const previousState = history[history.length - 1];
        setGrades(previousState);
        setHistory(prev => prev.slice(0, -1));
    };

    const conflicts = useMemo(() => {
        if (!grades || grades.length === 0) return [];
        const results = [];
        for (let i = 0; i < grades.length - 1; i++) {
            const gradeA = grades[i];
            const gradeB = grades[i + 1];
            gradeA.activities.forEach(actA => {
                gradeB.activities.forEach(actB => {
                    const startMax = Math.max(actA.start, actB.start);
                    const endMin = Math.min(actA.start + actA.duration, actB.start + actB.duration);
                    if (startMax < endMin) {
                        const isAudioA = actA.type === 'AUDIO';
                        const isQuietA = actA.type === 'QUIET';
                        const isAudioB = actB.type === 'AUDIO';
                        const isQuietB = actB.type === 'QUIET';
                        if ((isAudioA && isQuietB) || (isQuietA && isAudioB)) {
                            results.push({
                                gradeIndex: i,
                                start: startMax,
                                end: endMin,
                                reason: 'AUDIO_CLASH'
                            });
                        }
                    }
                });
            });
        }
        return results;
    }, [grades]);

    // Defensive empty state
    if (!grades || grades.length === 0) {
        return (
            <div className="w-full h-full flex items-center justify-center text-slate-400 font-mono italic p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-lg">
                No active schedule data found.
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full h-full text-slate-900 bg-white relative">
            {/* Header */}
            <div className="flex w-full h-10 border-b border-black bg-stone-50 z-30 relative items-center">
                <div className="w-32 flex-shrink-0 border-r border-black h-full flex items-center justify-center bg-white">
                    {history.length > 0 && (
                        <button
                            onClick={handleUndo}
                            className="text-xs font-mono flex items-center gap-1 text-slate-500 hover:text-black hover:underline transition-all"
                        >
                            <RotateCcw size={12} />
                            Undo ({history.length})
                        </button>
                    )}
                </div>
                <div className="flex-1 relative h-full flex items-end pb-1">
                    {Array.from({ length: TOTAL_HOURS + 1 }).map((_, i) => {
                        const hour = TIMELINE_START + i;
                        const leftPercent = (i / TOTAL_HOURS) * 100;
                        return (
                            <div key={hour} className="absolute text-xs font-medium text-slate-500 transform -translate-x-1/2" style={{ left: `${leftPercent}%` }}>
                                {hour}:00
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Content Area */}
            <div className="overflow-y-auto flex-1 relative">
                {grades.map((grade, index) => (
                    <GradeRow key={grade.id} grade={grade} index={index} />
                ))}

                {/* SVG Overlay for Conflicts */}
                {conflicts.length > 0 && (
                    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden" style={{ width: '100%', height: `${grades.length * 8}rem` }}>
                        {conflicts.map((conflict, i) => {
                            const startPercent = ((conflict.start - TIMELINE_START) / TOTAL_HOURS) * 100;
                            const durationPercent = ((conflict.end - conflict.start) / TOTAL_HOURS) * 100;
                            const topRem = (conflict.gradeIndex + 1) * 8; // Row boundary

                            return (
                                <div key={i} className="absolute pointer-events-auto" style={{
                                    left: `calc(8rem + ${startPercent}%)`,
                                    width: `${durationPercent}%`,
                                    top: `calc(${topRem}rem - 2rem)`,
                                    height: '4rem'
                                }}>

                                    {/* Render the actionable button over the SVG line */}
                                    <div className="w-full h-full flex flex-col items-center justify-center relative">
                                        {/* Red Line */}
                                        <div className="absolute w-0.5 h-full border-l-2 border-dashed border-red-500 animate-pulse"></div>

                                        <button
                                            onClick={() => handleResolve(conflict)}
                                            className="bg-red-100 border border-red-400 text-red-700 px-2 py-1 rounded shadow-lg flex items-center gap-1 text-[10px] font-bold uppercase animate-bounce-slow hover:bg-red-200 hover:scale-105 transition-all z-10"
                                        >
                                            <AlertTriangle size={12} />
                                            <span>Noise Gap</span>
                                            <span className="hidden group-hover:inline-flex items-center gap-1 ml-1 pl-1 border-l border-red-300 text-red-800 normal-case">
                                                <Sparkles size={10} />
                                                Auto-Fix
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MultiGradeTimeline;
