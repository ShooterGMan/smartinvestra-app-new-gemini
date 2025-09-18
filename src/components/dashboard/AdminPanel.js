import React, { useState } from 'react';
import UserManagement from '../admin/UserManagement';
import CoursesManager from '../admin/CoursesManager';
import ResearchPicksManager from '../admin/ResearchPicksManager';
import DealsManager from '../admin/DealsManager';
import EventsManager from '../admin/EventsManager';

const AdminPanel = ({ onDataChange }) => {
    const [adminTab, setAdminTab] = useState('courses'); // Default to the courses tab

    const TabButton = ({ tabName, label }) => (
        <button 
            onClick={() => setAdminTab(tabName)}
            className={`px-4 py-2 font-semibold rounded-t-lg transition-colors border-b-2 ${
                adminTab === tabName 
                ? 'border-blue-500 text-white' 
                : 'border-transparent text-gray-400 hover:border-gray-500 hover:text-gray-200'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <p className="mt-2 text-gray-400">Manage users and application content.</p>
            
            <div className="mt-8 border-b border-gray-700">
                <div className="flex space-x-2 -mb-px flex-wrap">
                    <TabButton tabName="courses" label="Courses" />
                    <TabButton tabName="picks" label="Research & Picks" />
                    <TabButton tabName="deals" label="Exclusive Deals" />
                    <TabButton tabName="events" label="Live Events" />
                    <TabButton tabName="users" label="Users" />
                </div>
            </div>

            <div className="mt-6">
                {adminTab === 'courses' && <CoursesManager onDataChange={onDataChange} />}
                {adminTab === 'picks' && <ResearchPicksManager onDataChange={onDataChange} />}
                {adminTab === 'deals' && <DealsManager onDataChange={onDataChange} />}
                {adminTab === 'events' && <EventsManager onDataChange={onDataChange} />}
                {adminTab === 'users' && <UserManagement onTransactionMade={onDataChange} />}
            </div>
        </div>
    );
};

export default AdminPanel;