import React, { useState } from 'react';
import Logo from './Logo';
import { MenuIcon, HomeIcon, BriefcaseIcon, UserPlusIcon, BarChartIcon, ZapIcon, CalendarIcon, SettingsIcon, ShieldIcon, LogOutIcon, EyeIcon, GraduationCapIcon, StarIcon } from '../../icons/Icons';
import { useNavigate, NavLink } from 'react-router-dom';

const Header = ({ onLoginClick, onSignupClick, user, onLogoutClick }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();

    const landingNavLinks = [
        { name: 'About', href: '#about' }, { name: 'How It Works', href: '#how-it-works' },
        { name: 'Opportunities', href: '#opportunities' }, { name: 'Resources', href: '#resources' },
        { name: 'Pricing', href: '#pricing' }, { name: 'Contact', href: '#contact' },
    ];
    const isPremium = user?.subscription === 'premium';
    const isAdmin = user?.role === 'admin';

    const handleLogoClick = () => { user ? navigate('/dashboard') : navigate('/'); };

    const NavItemMobile = ({ to, label, icon, isPremiumFeature = false }) => (
        <NavLink 
            to={to} 
            end={to === "/dashboard"}
            onClick={() => setIsMenuOpen(false)}
            className={({ isActive }) => `flex items-center justify-between w-full text-left px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-blue-900/40 text-blue-400 font-semibold' : 'hover:bg-gray-700/50 text-gray-300'}`}
        >
            <div className="flex items-center">{icon}<span className="ml-3">{label}</span></div>
            {isPremiumFeature && !isPremium && (<span className="text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full">Premium</span>)}
        </NavLink>
    );

    return (
        <header className="bg-black/80 backdrop-blur-lg sticky top-0 z-50 shadow-sm border-b border-gray-800">
            <div className="w-full px-6 py-4 flex justify-between items-center">
                <div className="flex-1 flex justify-start">
                    <button onClick={handleLogoClick}><Logo /></button>
                </div>
                <nav className="hidden lg:flex items-center justify-center gap-x-8">
                   {!user && ( landingNavLinks.map(link => <a key={link.name} href={link.href} className="text-gray-300 hover:text-blue-400 transition">{link.name}</a>) )}
                </nav>
                <div className="flex-1 hidden lg:flex items-center justify-end space-x-4">
                    {user ? (
                        <div className="flex items-center gap-2 bg-yellow-400/10 text-yellow-400 font-bold px-3 py-1 rounded-full">
                           <StarIcon isFilled={true} className="w-4 h-4" />
                           <span>{user.experiencePoints || 0} XP</span>
                        </div>
                    ) : (
                        <>
                            <button onClick={onLoginClick} className="bg-transparent border border-blue-500 text-blue-400 font-semibold px-6 py-2 rounded-lg hover:bg-blue-900/20 transition-all duration-300">Log In</button>
                            <button onClick={onSignupClick} className="bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300">Start Free</button>
                        </>
                    )}
                </div>
                <div className="lg:hidden flex-shrink-0">
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white"><MenuIcon /></button>
                </div>
            </div>
            {isMenuOpen && (
                <div className="lg:hidden px-6 pb-4 space-y-2 border-t border-gray-800">
                    {user ? (
                        <>
                            <NavItemMobile to="/dashboard" label="Overview" icon={<HomeIcon className="w-6 h-6"/>} />
                            <NavItemMobile to="/dashboard/learn" label="Learn" icon={<GraduationCapIcon className="w-6 h-6"/>} isPremiumFeature={true} />
                            <NavItemMobile to="/dashboard/portfolio" label="Portfolio" icon={<BriefcaseIcon className="w-6 h-6"/>} />
                            <NavItemMobile to="/dashboard/watchlist" label="Watchlist" icon={<EyeIcon className="w-6 h-6"/>} isPremiumFeature={true} />
                            <NavItemMobile to="/dashboard/research" label="Research & Picks" icon={<BarChartIcon className="w-6 h-6" />} isPremiumFeature={true} />
                            <NavItemMobile to="/dashboard/deals" label="Exclusive Deals" icon={<ZapIcon className="w-6 h-6" />} isPremiumFeature={true} />
                            <NavItemMobile to="/dashboard/events" label="Live Events" icon={<CalendarIcon className="w-6 h-6" />} isPremiumFeature={true} />
                            <NavItemMobile to="/dashboard/demat" label="Demat Accounts" icon={<UserPlusIcon className="w-6 h-6" />} />
                            <NavItemMobile to="/dashboard/settings" label="Settings" icon={<SettingsIcon className="w-6 h-6" />} />
                            {isAdmin && <NavItemMobile to="/dashboard/admin" label="Admin Panel" icon={<ShieldIcon className="w-6 h-6" />} />}
                            <div className="pt-2 mt-2 border-t border-gray-700">
                                <button onClick={() => { onLogoutClick(); setIsMenuOpen(false); }} className="flex items-center w-full text-left px-4 py-3 rounded-lg transition-colors text-red-400 hover:bg-red-900/40 hover:text-red-300"><LogOutIcon className="w-6 h-6" /><span className="ml-3">Logout</span></button>
                            </div>
                        </>
                    ) : (
                        <>
                            {landingNavLinks.map(link => <a key={link.name} href={link.href} onClick={() => setIsMenuOpen(false)} className="block text-gray-300 hover:text-blue-400 transition py-2">{link.name}</a>)}
                            <div className="flex flex-col space-y-2 pt-4 border-t border-gray-800">
                                <button onClick={() => {onLoginClick(); setIsMenuOpen(false);}} className="bg-transparent text-center border border-blue-500 text-blue-400 font-semibold px-6 py-2 rounded-lg hover:bg-blue-900/20 transition-all duration-300">Log In</button>
                                <button onClick={() => {onSignupClick(); setIsMenuOpen(false);}} className="bg-blue-600 text-white text-center font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300">Start Free</button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </header>
    );
};
export default Header