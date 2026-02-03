import React from 'react';
import { Clock, Book, Calendar, TrendingUp } from 'lucide-react';

const HomePage = () => {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Welcome back, Tilin. Here's what's happening today.</p>
                </div>
                <button className="px-4 py-2 bg-brand-600 text-white rounded-lg shadow-sm hover:bg-brand-700 transition-colors font-medium">
                    + New Lesson
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Upcoming Classes', value: '4', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Active Curricula', value: '12', icon: Book, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Pending Reviews', value: '6', icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Student Progress', value: '+18%', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${stat.bg} p-3 rounded-lg`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-800">{stat.value}</h3>
                        <p className="text-sm text-slate-500 font-medium mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Main Content Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Col */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 min-h-[300px]">
                        <h3 className="font-semibold text-slate-800 mb-4">Recent Activity</h3>
                        <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                            No recent activities
                        </div>
                    </div>
                </div>

                {/* Right Col */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-semibold text-slate-800 mb-4">Schedule</h3>
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-start p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100 cursor-pointer">
                                    <div className="w-2 h-10 bg-brand-200 rounded-full mr-3"></div>
                                    <div>
                                        <h4 className="text-sm font-medium text-slate-800">Grade {i} - Science</h4>
                                        <p className="text-xs text-slate-500">10:00 AM - 11:00 AM</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
