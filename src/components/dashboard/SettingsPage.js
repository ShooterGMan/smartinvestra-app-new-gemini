import React from 'react';

const SettingsPage = ({ user }) => (
    <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <h3 className="text-lg font-semibold text-white">Profile Information</h3>
                <p className="mt-1 text-sm text-gray-400">Update your account's profile information and email address.</p>
            </div>
            <div className="md:col-span-2 card p-6">
                <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                    <div>
                        <label className="block text-sm font-medium">Full Name</label>
                        <input type="text" defaultValue={user.displayName || ''} className="mt-1 form-input" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium">Email Address</label>
                        <input type="email" defaultValue={user.email || ''} className="mt-1 form-input" readOnly />
                    </div>
                    <div className="text-right">
                        <button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-700 pt-8">
            <div className="md:col-span-1">
                <h3 className="text-lg font-semibold text-white">Subscription</h3>
                <p className="mt-1 text-sm text-gray-400">Manage your subscription plan.</p>
            </div>
            <div className="md:col-span-2 card p-6 flex justify-between items-center">
                <div>
                    <p>You are currently on the <span className="font-bold text-blue-500 capitalize">{user.subscription} Plan</span>.</p>
                </div>
                <button className="bg-gray-700 text-white font-semibold px-4 py-2 rounded-lg hover:bg-gray-600">Manage Plan</button>
            </div>
        </div>
    </div>
);

export default SettingsPage;