import React from 'react';
import { NavLink, Outlet } from 'react-router-dom'; // <-- Import NavLink and Outlet
import { useAuth } from '../../context/AuthContext'; // <-- Import useAuth
import { HomeIcon, BriefcaseIcon, UserPlusIcon, BarChartIcon, ZapIcon, CalendarIcon, SettingsIcon, ShieldIcon, LogOutIcon, EyeIcon, GraduationCapIcon } from '../../icons/Icons';

const DashboardPage = ({ onLogoutClick }) => {
    const { user } = useAuth(); // Get user from context to check for admin status
    const isPremium = user?.subscription === 'premium';
    const isAdmin = user?.role === 'admin';

    // This component is now a link that knows if it's "active"
    const NavItem = ({ to, icon, label, isPremiumFeature = false }) => (
        <NavLink 
            to={to}
            end // Add 'end' for the main dashboard link to avoid it being always active
            className={({ isActive }) =>
                `flex items-center justify-between w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    isActive ? 'bg-blue-900/40 text-blue-400 font-semibold' : 'hover:bg-gray-700/50 text-gray-300'
                }`
            }
        >
            <div className="flex items-center">{icon}<span className="ml-3">{label}</span></div>
            {isPremiumFeature && !isPremium && (<span className="text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full">Premium</span>)}
        </NavLink>
    );

    return (
        <div className="w-full px-6 py-8">
            <div className="flex flex-col md:flex-row gap-8">
                <aside className="hidden md:block w-full md:w-64 flex-shrink-0">
                    <nav className="space-y-2 flex flex-col h-full">
                        <div className="flex-grow">
                            <NavItem to="/dashboard" icon={<HomeIcon className="w-6 h-6" />} label="Overview" />
                            <NavItem to="/dashboard/learn" icon={<GraduationCapIcon className="w-6 h-6" />} label="Learn" isPremiumFeature={true} />
                            <NavItem to="/dashboard/portfolio" icon={<BriefcaseIcon className="w-6 h-6" />} label="Portfolio" />
                            <NavItem to="/dashboard/watchlist" icon={<EyeIcon className="w-6 h-6" />} label="Watchlist" isPremiumFeature={true} />
                            <NavItem to="/dashboard/research" icon={<BarChartIcon className="w-6 h-6" />} label="Research & Picks" isPremiumFeature={true} />
                            <NavItem to="/dashboard/deals" icon={<ZapIcon className="w-6 h-6" />} label="Exclusive Deals" isPremiumFeature={true} />
                            <NavItem to="/dashboard/events" icon={<CalendarIcon className="w-6 h-6" />} label="Live Events" isPremiumFeature={true} />
                            <NavItem to="/dashboard/demat" icon={<UserPlusIcon className="w-6 h-6" />} label="Demat Accounts" />
                            <NavItem to="/dashboard/settings" icon={<SettingsIcon className="w-6 h-6" />} label="Settings" />
                            {isAdmin && <NavItem to="/dashboard/admin" icon={<ShieldIcon className="w-6 h-6" />} label="Admin Panel" />}
                        </div>
                        <div className="mt-6">
                            <button onClick={onLogoutClick} className="flex items-center w-full text-left px-4 py-3 rounded-lg transition-colors text-red-400 hover:bg-red-900/40 hover:text-red-300">
                                <LogOutIcon className="w-6 h-6" /><span className="ml-3">Logout</span>
                            </button>
                        </div>
                    </nav>
                </aside>
                {/* Outlet is the placeholder where the child routes will be rendered */}
                <main className="flex-grow">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardPage;