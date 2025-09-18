import React from 'react';
import AdvancedRealTimeChartWidget from '../widgets/AdvancedRealTimeChartWidget';
import TopStoriesWidget from '../widgets/TopStoriesWidget';

const DashboardOverview = ({ user }) => {
    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
            <p className="mt-2 text-gray-400">Welcome back, {user.displayName || user.email}.</p>
            
            <div className="mt-8 card p-0 h-[500px] overflow-hidden">
                <AdvancedRealTimeChartWidget />
            </div>

            {/* --- The StatCards have been removed from this section --- */}

            <div className="mt-8 card h-[550px]">
                <TopStoriesWidget />
            </div>
        </div>
    );
};

export default DashboardOverview;