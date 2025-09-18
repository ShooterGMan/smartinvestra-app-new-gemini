import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { auth, signOut, createUserWithEmailAndPassword, updateProfile, setDoc, doc, db, updateDoc, getDoc, signInWithEmailAndPassword, signInWithPopup, googleProvider } from './config/firebase';
import { PortfolioProvider } from './context/PortfolioContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Common Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import LandingPage from './components/landing/LandingPage';
import AuthModal from './components/modals/AuthModal';
import PaymentModal from './components/modals/PaymentModal';

// Dashboard & Feature Pages
import DashboardPage from './components/dashboard/DashboardPage';
import DashboardOverview from './components/dashboard/DashboardOverview';
import PortfolioPage from './components/dashboard/PortfolioPage';
import WatchlistPage from './components/dashboard/WatchlistPage';
import ResearchPage from './components/dashboard/ResearchPage';
import DealsPage from './components/dashboard/DealsPage';
import EventsPage from './components/dashboard/EventsPage';
import DematPage from './components/dashboard/DematPage';
import SettingsPage from './components/dashboard/SettingsPage';
import AdminPanel from './components/dashboard/AdminPanel';
import LearningPage from './components/dashboard/LearningPage';
import CourseDetailPage from './components/dashboard/CourseDetailPage';
import LessonPage from './components/dashboard/LessonPage';
import AssetDetailPage from './components/dashboard/AssetDetailPage';

// This component protects routes that ONLY logged-in users can see.
const LoggedInRoute = ({ user }) => {
    if (!user) { return <Navigate to="/" replace />; }
    return <Outlet />;
};

// This component protects routes that ONLY logged-OUT users can see.
const LoggedOutRoute = ({ user }) => {
    if (user) { return <Navigate to="/dashboard" replace />; }
    return <Outlet />;
}

const AppContent = () => {
    const { user, isLoading } = useAuth();
    
    const [authModal, setAuthModal] = useState({ isOpen: false, type: 'login' });
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [dataVersion, setDataVersion] = useState(0);

    const triggerDataRefresh = () => {
        setDataVersion(v => v + 1);
    };

    const handleEmailPasswordAuth = async (type, email, password, name) => {
        if (type === 'signup') {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            await setDoc(doc(db, "users", userCredential.user.uid), { name, email, subscription: 'free', role: 'user', dematId: `SI${Math.random().toString(36).substring(2, 10).toUpperCase()}` });
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }
        setAuthModal({ isOpen: false, type: 'login' });
    };

    const handleGoogleSignIn = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            setAuthModal({ isOpen: false, type: 'login' });
        } catch (error) { console.error("Google Sign-In Error:", error); }
    };

    const handleLogout = async () => { await signOut(auth); };
    const handleUnlockPremium = () => { if (user) { setPaymentModalOpen(true); } else { setAuthModal({ isOpen: true, type: 'login' }); } };
    const handlePaymentSuccess = async () => {
        if (user) {
            const userDocRef = doc(db, "users", user.uid);
            await updateDoc(userDocRef, { subscription: 'premium' });
            // Ideally, you'd call a refetchUser() function from context here.
        }
    };

    if (isLoading) {
        return <div className="bg-black min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div></div>;
    }

    return (
        <PortfolioProvider user={user} portfolioVersion={dataVersion}>
            <BrowserRouter>
                <div className="bg-black text-gray-300 min-h-screen flex flex-col">
                    <Header
                        user={user}
                        onLoginClick={() => setAuthModal({ isOpen: true, type: 'login' })}
                        onSignupClick={() => setAuthModal({ isOpen: true, type: 'signup' })}
                        onLogoutClick={handleLogout}
                    />
                    <main className="flex-grow">
                        <Routes>
                            <Route element={<LoggedOutRoute user={user} />}>
                                <Route path="/" element={<LandingPage onUnlockPremium={handleUnlockPremium} />} />
                            </Route>
                            
                            <Route element={<LoggedInRoute user={user} />}>
                                {/* --- The New Nested Dashboard Routes --- */}
                                <Route path="/dashboard" element={<DashboardPage onLogoutClick={handleLogout} />}>
                                    <Route index element={<DashboardOverview user={user} />} />
                                    <Route path="portfolio" element={<PortfolioPage user={user} />} />
                                    <Route path="watchlist" element={<WatchlistPage user={user} />} />
                                    <Route path="learn" element={<LearningPage />} />
                                    <Route path="research" element={<ResearchPage dataVersion={dataVersion} />} />
                                    <Route path="deals" element={<DealsPage dataVersion={dataVersion} />} />
                                    <Route path="events" element={<EventsPage dataVersion={dataVersion} />} />
                                    <Route path="demat" element={<DematPage />} />
                                    <Route path="settings" element={<SettingsPage user={user} />} />
                                    <Route path="admin" element={<AdminPanel onDataChange={triggerDataRefresh} />} />
                                </Route>
                                
                                {/* --- Other Top-Level Logged-In Routes --- */}
                                <Route path="/learn/:courseId" element={<CourseDetailPage onUnlockPremium={handleUnlockPremium} />} />
                                <Route path="/learn/:courseId/:lessonId" element={<LessonPage />} />
                                <Route path="/asset/:symbol" element={<AssetDetailPage />} />
                            </Route>
                        </Routes>
                    </main>
                    <Footer />
                    <AuthModal isOpen={authModal.isOpen} type={authModal.type} onClose={() => setAuthModal({ ...authModal, isOpen: false })} onSwitch={() => setAuthModal({ ...authModal, type: authModal.type === 'login' ? 'signup' : 'login' })} handleAuth={handleEmailPasswordAuth} handleGoogleSignIn={handleGoogleSignIn} />
                    <PaymentModal isOpen={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} onPaymentSuccess={handlePaymentSuccess} />
                </div>
            </BrowserRouter>
        </PortfolioProvider>
    );
}

// The main App component is now just a provider wrapper
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}