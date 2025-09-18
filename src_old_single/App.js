import React, { useState, useEffect, useRef, memo, createContext, useContext, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup
} from 'firebase/auth';
import { 
    getFirestore, 
    doc, 
    setDoc, 
    getDoc, 
    updateDoc, 
    collection, 
    query, 
    where, 
    getDocs,
    addDoc,
    serverTimestamp,
    orderBy,
    deleteDoc,
    onSnapshot // <-- IMPORT onSnapshot for real-time updates
} from 'firebase/firestore';


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDRUlQFYrUUFcL0XmDJcynefeTZ5SgtMvY",
  authDomain: "smartinvestra-app.firebaseapp.com",
  projectId: "smartinvestra-app",
  storageBucket: "smartinvestra-app.firebasestorage.app",
  messagingSenderId: "1023796863246",
  appId: "1:1023796863246:web:61ac08d82ab9cffe49b75f"
};

// --- Add your FMP API Key here ---
const FMP_API_KEY = "Ev8ekMsSddcVac915qwTKsyZCUqXfPHc";


// --- Initialize Firebase and its services ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();


// --- ICONS ---
const GoogleIcon = () => <svg viewBox="0 0 48 48" width="24px" height="24px"><path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path><path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path><path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path><path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C42.021,35.591,44,30.134,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path></svg>;
const MenuIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>;
const XIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const CheckCircleIcon=({className})=><svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
const BarChartIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="20" y2="10"></line><line x1="18" x2="18" y1="20" y2="4"></line><line x1="6" x2="6" y1="20" y2="16"></line></svg>;
const RocketIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.3.05-3.1S5.34 15.64 4.5 16.5z"></path><path d="M12 12c3 3 5 5 5 5s3-2 3-5-2-5-5-5-5 2-5 5z"></path><path d="M12 12L7 7"></path><path d="m7 17 5-5"></path></svg>;
const BrainCircuitIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a2.5 2.5 0 0 1 3 4"></path><path d="M12 2a2.5 2.5 0 0 0-3 4"></path><path d="M12 13h.01"></path><path d="M15 9.3a2.5 2.5 0 0 1 0 5.4"></path><path d="M9 9.3a2.5 2.5 0 0 0 0 5.4"></path><path d="M12 2a2.5 2.5 0 0 1-3 4"></path><path d="M12 2a2.5 2.5 0 0 0 3 4"></path><path d="M12 21v-3"></path><path d="M12 13a2.5 2.5 0 0 1-3-4"></path><path d="M12 13a2.5 2.5 0 0 0-3-4"></path><path d="M12 13a2.5 2.5 0 0 1 3-4"></path><path d="M12 13a2.5 2.5 0 0 0 3-4"></path><path d="M17.6 15a2.5 2.5 0 0 1-3.4-3"></path><path d="M6.4 15a2.5 2.5 0 0 0-3.4-3"></path><path d="M17.6 9a2.5 2.5 0 0 0-3.4 3"></path><path d="M6.4 9a2.5 2.5 0 0 1-3.4 3"></path></svg>;
const LockIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>;
const LibraryIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16"></path><path d="M2 18.27v-1.43c0-1.3 1.3-2.4 2.8-2.4h14.4c1.5 0 2.8 1.1 2.8 2.4v1.43"></path><path d="M2 14.27v-1.43c0-1.3 1.3-2.4 2.8-2.4h14.4c1.5 0 2.8 1.1 2.8 2.4v1.43"></path><path d="M4 6h16"></path><path d="M2 10.27V8.84c0-1.3 1.3-2.4 2.8-2.4h14.4c1.5 0 2.8 1.1 2.8 2.4v1.43"></path><path d="M12 6V2"></path></svg>;
const DiamondIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z"></path></svg>;
const HomeIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>;
const BriefcaseIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>;
const SettingsIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
const ZapIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>;
const CalendarIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const MessageSquareIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>;
const MailIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>;
const UserPlusIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="17" y1="11" x2="23" y2="11"></line></svg>;
const LogOutIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
const ShieldIcon=()=><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>;
const BookmarkIcon = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>;
const BookmarkCheckIcon = ({ className }) => <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>;


// --- Portfolio Data Context ---
const PortfolioContext = createContext();

const usePortfolio = () => {
    return useContext(PortfolioContext);
};

// --- FIXED: Custom hook now uses onSnapshot correctly for real-time portfolio updates ---
const usePortfolioData = (user) => {
    const [portfolio, setPortfolio] = useState({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) {
            setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
            setLoading(false);
            return;
        }

        setLoading(true);
        const transactionsRef = collection(db, "users", user.uid, "transactions");
        const q = query(transactionsRef, orderBy("date", "desc"));

        const unsubscribe = onSnapshot(q, async (querySnapshot) => {
            try {
                const transactions = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                if (transactions.length === 0) {
                    setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions: [] });
                    setLoading(false); // Set loading false for empty portfolio
                    return;
                }

                const holdingsMap = transactions.reduce((acc, tx) => {
                    const { symbol, quantity, price, type } = tx;
                    if (!acc[symbol]) {
                        acc[symbol] = { symbol, totalQuantity: 0, totalCost: 0 };
                    }
                    if (type === 'buy') {
                        acc[symbol].totalQuantity += quantity;
                        acc[symbol].totalCost += quantity * price;
                    } else if (type === 'sell') {
                        const avgCost = acc[symbol].totalQuantity > 0 ? acc[symbol].totalCost / acc[symbol].totalQuantity : 0;
                        acc[symbol].totalCost -= quantity * avgCost;
                        acc[symbol].totalQuantity -= quantity;
                    }
                    return acc;
                }, {});

                const currentHoldings = Object.values(holdingsMap)
                    .filter(h => h.totalQuantity > 0.00001)
                    .map(h => ({
                        symbol: h.symbol,
                        quantity: h.totalQuantity,
                        purchasePrice: h.totalCost / h.totalQuantity,
                    }));

                if (currentHoldings.length === 0) {
                       setPortfolio({ holdings: [], totals: { portfolioValue: 0, todaysGainLoss: 0, overallGainLoss: 0 }, transactions });
                       setLoading(false); // Also set loading false here
                       return;
                }

                const stockSymbols = currentHoldings.filter(h => !h.symbol.endsWith('USD')).map(h => h.symbol).join(',');
                const cryptoSymbols = currentHoldings.filter(h => h.symbol.endsWith('USD')).map(h => h.symbol).join(',');
                
                const priceMap = {};
                
                if (stockSymbols) {
                    const response = await fetch(`https://financialmodelingprep.com/api/v3/quote/${stockSymbols}?apikey=${FMP_API_KEY}`);
                    if (response.ok) {
                        const quotes = await response.json();
                        quotes.forEach(quote => {
                            priceMap[quote.symbol] = { price: quote.price, change: quote.change, name: quote.name };
                        });
                    }
                }

                if (cryptoSymbols) {
                    const response = await fetch(`https://financialmodelingprep.com/api/v3/quote/${cryptoSymbols}?apikey=${FMP_API_KEY}`);
                    if (response.ok) {
                        const quotes = await response.json();
                        quotes.forEach(quote => {
                            priceMap[quote.symbol] = { price: quote.price, change: quote.change, name: quote.name };
                        });
                    }
                }

                let totalPortfolioValue = 0;
                let totalTodaysGainLoss = 0;
                let totalInvestment = 0;

                const calculatedHoldings = currentHoldings.map(holding => {
                    const marketData = priceMap[holding.symbol];
                    if (!marketData) return null;

                    const ltp = marketData.price;
                    const currentValue = holding.quantity * ltp;
                    const pnl = (ltp - holding.purchasePrice) * holding.quantity;
                    const todaysPnl = marketData.change * holding.quantity;

                    totalPortfolioValue += currentValue;
                    totalTodaysGainLoss += todaysPnl;
                    totalInvestment += holding.quantity * holding.purchasePrice;
                    
                    return { ...holding, name: marketData.name || holding.symbol, ltp, currentValue, pnl, todaysPnl };
                }).filter(Boolean);

                const totalOverallGainLoss = totalPortfolioValue - totalInvestment;

                setPortfolio({
                    holdings: calculatedHoldings,
                    totals: { portfolioValue: totalPortfolioValue, todaysGainLoss: totalTodaysGainLoss, overallGainLoss: totalOverallGainLoss },
                    transactions
                });

            } catch (err) {
                console.error("Portfolio calculation error:", err);
                setError(err.message);
            } finally {
                setLoading(false); // Set loading to false after the first successful calculation
            }
        }, (err) => {
            console.error("Firestore listener error:", err);
            setError("Failed to listen for portfolio updates.");
            setLoading(false);
        });

        return () => unsubscribe();

    }, [user]); // The dependency array is now correctly set to just [user]

    return { portfolio, loading, error };
};


const PortfolioProvider = ({ children, user }) => {
    const portfolioData = usePortfolioData(user);
    return (
        <PortfolioContext.Provider value={portfolioData}>
            {children}
        </PortfolioContext.Provider>
    );
};


// --- UI HELPER COMPONENTS ---
const Logo=()=>(<div className="flex items-center space-x-2"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L2 7L12 12L22 7L12 2Z" className="fill-blue-500" /><path d="M2 17L12 22L22 17L12 12L2 17Z" className="fill-blue-600" /><path d="M2 12L12 17L22 12L12 7L2 12Z" className="fill-blue-400" /></svg><span className="text-2xl font-bold text-white">Smart<span className="text-blue-500">Investra</span></span></div>);
const GradientText=({children})=><span className="bg-gradient-to-r from-blue-500 to-blue-400 bg-clip-text text-transparent">{children}</span>;
const SectionTitle=({children})=><h2 className="text-3xl md:text-4xl font-bold text-white text-center">{children}</h2>;
const SectionSubtitle=({children})=><p className="mt-4 text-lg text-gray-400 text-center max-w-3xl mx-auto">{children}</p>;
const formatCurrency = (value) => {
    if (typeof value !== 'number') return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
};

// --- APP STRUCTURE COMPONENTS ---
const Header=({onLoginClick,onSignupClick,user,setPage, onLogoutClick, dashboardTab, setDashboardTab})=>{
    const [isMenuOpen,setIsMenuOpen]=useState(false);
    const landingNavLinks=[{name:'About',href:'#about'},{name:'How It Works',href:'#how-it-works'},{name:'Opportunities',href:'#opportunities'},{name:'Resources',href:'#resources'},{name:'Pricing',href:'#pricing'},{name:'Contact',href:'#contact'},];
    const isPremium = user?.subscription === 'premium';
    const isAdmin = user?.role === 'admin';

    const handleMobileNavClick = (tab) => {
        setDashboardTab(tab);
        setIsMenuOpen(false);
    }

    const NavItemMobile=({tabName,icon,label,activeTab,setActiveTab,isPremiumFeature=false,isPremium=false})=>(<button onClick={()=>setActiveTab(tabName)} className={`flex items-center justify-between w-full text-left px-4 py-3 rounded-lg transition-colors ${activeTab===tabName?'bg-blue-900/40 text-blue-400 font-semibold':'hover:bg-gray-700/50 text-gray-300'}`}><div className="flex items-center">{icon}<span className="ml-3">{label}</span></div>{isPremiumFeature&&!isPremium&&(<span className="text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full">Premium</span>)}</button>);

    return(<header className="bg-black/80 backdrop-blur-lg sticky top-0 z-50 shadow-sm border-b border-gray-800"><div className="w-full px-6 py-4 flex justify-between items-center"><div className="flex-1 flex justify-start"><button onClick={()=>setPage('landing')}><Logo /></button></div><nav className="hidden lg:flex items-center justify-center gap-x-8">{!user&&(landingNavLinks.map(link=><a key={link.name} href={link.href} className="text-gray-300 hover:text-blue-400 transition">{link.name}</a>))}</nav><div className="flex-1 hidden lg:flex items-center justify-end space-x-4">{!user&&(<><button onClick={onLoginClick} className="bg-transparent border border-blue-500 text-blue-400 font-semibold px-6 py-2 rounded-lg hover:bg-blue-900/20 transition-all duration-300">Log In</button><button onClick={onSignupClick} className="bg-blue-600 text-white font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300">Start Free</button></>)}</div><div className="lg:hidden flex-shrink-0"><button onClick={()=>setIsMenuOpen(!isMenuOpen)} className="text-white"><MenuIcon /></button></div></div>{isMenuOpen&&(<div className="lg:hidden px-6 pb-4 space-y-2 border-t border-gray-800">{user ? (<>
        <NavItemMobile tabName="overview" label="Overview" icon={<HomeIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} />
        <NavItemMobile tabName="portfolio" label="Portfolio" icon={<BriefcaseIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} />
        <NavItemMobile tabName="demat" label="Demat Accounts" icon={<UserPlusIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} />
        <NavItemMobile tabName="research" label="Research & Picks" icon={<BarChartIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} isPremiumFeature={true} isPremium={isPremium} />
        <NavItemMobile tabName="deals" label="Exclusive Deals" icon={<ZapIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} isPremiumFeature={true} isPremium={isPremium} />
        <NavItemMobile tabName="events" label="Live Events" icon={<CalendarIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} isPremiumFeature={true} isPremium={isPremium} />
        <NavItemMobile tabName="settings" label="Settings" icon={<SettingsIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} />
        {isAdmin && <NavItemMobile tabName="admin" label="Admin Panel" icon={<ShieldIcon className="w-6 h-6"/>} activeTab={dashboardTab} setActiveTab={handleMobileNavClick} />}
        <div className="pt-2 mt-2 border-t border-gray-700">
            <button onClick={() => {onLogoutClick(); setIsMenuOpen(false);}} className="flex items-center w-full text-left px-4 py-3 rounded-lg transition-colors text-red-400 hover:bg-red-900/40 hover:text-red-300"><LogOutIcon className="w-6 h-6" /><span className="ml-3">Logout</span></button>
        </div>
    </>) : (<>{landingNavLinks.map(link=><a key={link.name} href={link.href} className="block text-gray-300 hover:text-blue-400 transition">{link.name}</a>)}<div className="flex flex-col space-y-2 pt-4 border-t border-gray-800"><button onClick={onLoginClick} className="bg-transparent text-center border border-blue-500 text-blue-400 font-semibold px-6 py-2 rounded-lg hover:bg-blue-900/20 transition-all duration-300">Log In</button><button onClick={onSignupClick} className="bg-blue-600 text-white text-center font-semibold px-6 py-2 rounded-lg hover:bg-blue-700 transition-all duration-300">Start Free</button></div></>)}</div>)}</header>);};
const Footer=()=>(<footer className="bg-black text-white"><div className="w-full px-6 py-12 text-center"><p>&copy; 2025 SmartInvestra. All Rights Reserved.</p><p className="mt-2 text-sm text-gray-400">Disclaimer: Investments are subject to market risks. Please read all scheme-related documents carefully before investing.</p></div></footer>);
const TickerTapeWidget = memo(function TickerTapeWidget() {
    const container = useRef(null);
    useEffect(() => {
        if (!container.current || container.current.querySelector('script')) return;
        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
        script.type = "text/javascript";
        script.async = true;
        const config = {"symbols": [{"description": "SENSEX", "proName": "BSE:SENSEX"},{"description": "NIFTY 50", "proName": "NSE:NIFTY50"},{"proName": "NASDAQ:AAPL", "title": "Apple"},{"proName": "NASDAQ:GOOGL", "title": "Google"},{"proName": "NASDAQ:MSFT", "title": "Microsoft"},{"description": "USD/INR", "proName": "FX_IDC:USDINR"}],"showSymbolLogo": true,"colorTheme": "dark","isTransparent": true,"displayMode": "adaptive","locale": "in"};
        script.innerHTML = JSON.stringify(config);
        container.current.appendChild(script);
    }, []);
    return (<div className="tradingview-widget-container" ref={container}><div className="tradingview-widget-container__widget"></div></div>);
});
const AboutSection=()=>(<>
    <div className="py-2 bg-black border-y border-gray-800"><TickerTapeWidget /></div>
    <section id="about" className="py-20 md:py-28 bg-gray-900"><div className="w-full px-6"><div className="grid md:grid-cols-3 gap-8"><div className="card text-center p-8"><div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto"><BarChartIcon className="w-8 h-8 text-blue-400" /></div><h3 className="text-xl font-bold text-white mb-3">Beginner Friendly, Pro Tools</h3><p className="text-gray-400">Start with simple portfolios and graduate to advanced tools as your confidence grows.</p></div><div className="card text-center p-8"><div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto"><RocketIcon className="w-8 h-8 text-blue-400" /></div><h3 className="text-xl font-bold text-white mb-3">Beyond the Stock Market</h3><p className="text-gray-400">Gain access to exclusive opportunities like pre-IPOs and fractional real estate.</p></div><div className="card text-center p-8"><div className="flex items-center justify-center w-16 h-16 bg-blue-900/30 rounded-full mb-6 mx-auto"><BrainCircuitIcon className="w-8 h-8 text-blue-400" /></div><h3 className="text-xl font-bold text-white mb-3">Education + Execution</h3><p className="text-gray-400">Learn the 'why' behind every investment and execute your strategy on one seamless platform.</p></div></div></div></section>
</>);
const HowItWorksSection=()=>(<section id="how-it-works" className="py-20 md:py-28 bg-black"><div className="w-full px-6"><SectionTitle>Get Started in Minutes</SectionTitle><SectionSubtitle>A simple, guided path to begin your investment journey.</SectionSubtitle><div className="mt-16 max-w-5xl mx-auto relative"><div className="hidden md:block absolute top-12 left-0 w-full h-0.5 border-t-2 border-dashed border-gray-700"></div><div className="grid md:grid-cols-4 gap-12 relative"><div className="text-center"><div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">1</div><h3 className="mt-6 text-lg font-semibold text-white">Create Account</h3><p className="mt-2 text-gray-400">Sign up for free and take our quick investor profile quiz.</p></div><div className="text-center"><div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">2</div><h3 className="mt-6 text-lg font-semibold text-white">Get Matched</h3><p className="mt-2 text-gray-400">We'll match you with starter or premium opportunities.</p></div><div className="text-center"><div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">3</div><h3 className="mt-6 text-lg font-semibold text-white">Open Trading A/C</h3><p className="mt-2 text-gray-400">Seamlessly open an account with our partners if needed.</p></div><div className="text-center"><div className="relative z-10 flex items-center justify-center w-24 h-24 mx-auto bg-black border-4 border-blue-500 rounded-full text-3xl font-bold text-blue-500">4</div><h3 className="mt-6 text-lg font-semibold text-white">Start Investing</h3><p className="mt-2 text-gray-400">Invest and track your portfolio's growth on your dashboard.</p></div></div></div></div></section>);
const OpportunitiesSection=()=>(<section id="opportunities" className="py-20 md:py-28 bg-gray-900"><div className="w-full px-6"><SectionTitle>Explore Investment Opportunities</SectionTitle><SectionSubtitle>A curated selection of investment products to help you build a diversified portfolio.</SectionSubtitle><div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-8"><div className="card p-6"><h3 className="text-xl font-bold text-white mb-3">Equity & ETF Recommendations</h3><p className="text-gray-400">Data-driven stock and ETF picks from our expert research team.</p><div className="mt-4 bg-yellow-900/30 text-yellow-300 text-xs font-bold px-3 py-1 rounded-full inline-flex items-center gap-2"><LockIcon /><span>Premium</span></div></div><div className="card p-6"><h3 className="text-xl font-bold text-white mb-3">Mutual Fund Baskets</h3><p className="text-gray-400">Themed and goal-based mutual fund portfolios for easy diversification.</p></div><div className="card p-6"><h3 className="text-xl font-bold text-white mb-3">Alternative Investments</h3><p className="text-gray-400">Explore assets beyond traditional markets for higher growth potential.</p></div><div className="card p-6"><h3 className="text-xl font-bold text-white mb-3">Real Estate Fractional Opportunities</h3><p className="text-gray-400">Own a piece of high-value commercial and residential properties.</p></div><div className="card p-6"><h3 className="text-xl font-bold text-white mb-3">Pre-IPO Companies</h3><p className="text-gray-400">Invest in promising startups before they go public. High risk, high reward.</p></div><div className="card p-6 bg-gray-800/50 flex items-center justify-center text-center"><h3 className="text-xl font-bold text-white">More Coming Soon...</h3></div></div></div></section>);
const ResourcesSection=()=>(<section id="resources" className="py-20 md:py-28 bg-black"><div className="w-full px-6"><SectionTitle>The SmartInvestra Learning Hub</SectionTitle><SectionSubtitle>Knowledge is the best investment. Empower yourself with our expert resources.</SectionSubtitle><div className="mt-16 grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"><div className="card p-8"><LibraryIcon className="w-12 h-12 text-blue-500 mb-4" /><h3 className="text-2xl font-bold mb-3 text-white">Free Resources</h3><p className="mb-6 text-gray-400">Get started with our collection of articles, guides, and market explainers. Perfect for beginners.</p><a href="#" className="font-semibold text-blue-400 hover:underline">Browse Free Articles &rarr;</a></div><div className="card p-8"><DiamondIcon className="w-12 h-12 text-blue-500 mb-4" /><h3 className="text-2xl font-bold mb-3 text-white">Premium Content</h3><p className="mb-6 text-gray-400">Unlock deep-dive reports, exclusive videos, and recorded masterclasses from industry experts.</p><a href="#" className="font-semibold text-blue-400 hover:underline">Explore Premium Hub &rarr;</a></div></div></div></section>);
const ContactSection=()=>(<section id="contact" className="py-20 md:py-28 bg-gray-900"><div className="w-full px-6"><SectionTitle>We're Here to Help</SectionTitle><SectionSubtitle>Have questions? Our support team is ready to assist you on your investment journey.</SectionSubtitle><div className="mt-16 grid md:grid-cols-3 gap-8 max-w-5xl mx-auto"><div className="card text-center p-8"><MessageSquareIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" /><h3 className="text-xl font-bold mb-2 text-white">Live Chat</h3><p className="text-gray-400">Get instant answers from our support team during business hours.</p></div><div className="card text-center p-8"><MailIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" /><h3 className="text-xl font-bold mb-2 text-white">Email Support</h3><p className="text-gray-400">Send us an email anytime and we'll get back to you within 24 hours.</p></div><div className="card text-center p-8"><CalendarIcon className="w-12 h-12 text-blue-500 mx-auto mb-4" /><h3 className="text-xl font-bold mb-2 text-white">Event Calendar</h3><p className="text-gray-400">Join our exclusive investor meetups and live webinars.</p></div></div></div></section>);
const HeroAnimation=()=>{return(<div className="relative w-full max-w-lg h-64 md:h-80 mx-auto"><style>{`.anim-bar { animation: grow 1.5s infinite alternate; } @keyframes grow { 0% { transform: scaleY(0.1); } 100% { transform: scaleY(1); } }`}</style><div className="absolute inset-0 flex items-end justify-around space-x-2">{[...Array(12)].map((_,i)=>(<div key={i} className="anim-bar w-4 bg-blue-500/30 rounded-t-full" style={{height:`${20+Math.random()*80}%`,animationDelay:`${i*0.1}s`}}></div>))}</div><div className="absolute inset-0 flex items-center justify-center"><div className="w-32 h-32 md:w-40 md:h-40 bg-gray-900/50 rounded-full flex items-center justify-center backdrop-blur-sm"><svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-blue-500"><path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" /><path d="M2 17L12 22L22 17L12 12L2 17Z" fill="currentColor" opacity="0.7" /><path d="M2 12L12 17L22 12L12 7L2 12Z" fill="currentColor" opacity="0.4" /></svg></div></div></div>);};
const LandingPage=({onUnlockPremium, theme})=>(<main><section id="hero" className="py-20 md:py-28 bg-black"><div className="w-full px-6 grid md:grid-cols-2 gap-12 items-center"><div className="text-center md:text-left"><h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">Invest <GradientText>Smarter</GradientText>. Grow <GradientText>Faster</GradientText>.</h1><p className="mt-6 text-lg md:text-xl text-gray-400">From your first mutual fund to exclusive pre-IPO deals — SmartInvestra gives you the tools, research, and access you need to grow wealth confidently.</p></div><div className="mt-8 md:mt-0"><HeroAnimation /></div></div></section><AboutSection theme={theme} /><HowItWorksSection /><OpportunitiesSection /><ResourcesSection /><section id="pricing" className="py-20 md:py-28 bg-black"><div className="w-full px-6"><SectionTitle>Find the Perfect Plan</SectionTitle><div className="mt-16 grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto"><div className="card p-8"><h3 className="text-2xl font-bold text-white">Free</h3><p className="mt-6 text-4xl font-extrabold text-white">₹0 <span className="text-xl font-medium text-gray-400">/ month</span></p><ul className="mt-8 space-y-4 text-gray-300"><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3"/> Weekly market insights</li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3"/> Starter portfolios</li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3"/> SIP & goal calculators</li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3"/> Beginner video courses</li></ul></div><div className="card p-8 border-2 border-blue-500 relative"><div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-4 py-1 rounded-bl-lg">MOST POPULAR</div><h3 className="text-2xl font-bold text-blue-400">Premium</h3><p className="mt-6 text-4xl font-extrabold text-white">₹499 <span className="text-xl font-medium text-gray-400">/ first month</span></p><ul className="mt-8 space-y-4 text-gray-300"><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3"/> <span className="font-semibold text-gray-100">Exclusive stock picks</span></li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3"/> <span className="font-semibold text-gray-100">Priority access to pre-IPO deals</span></li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3"/> <span className="font-semibold text-gray-100">AI-powered portfolio tracking</span></li><li className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-blue-500 mr-3"/> <span className="font-semibold text-gray-100">Weekly live market calls</span></li></ul><button onClick={onUnlockPremium} className="mt-10 w-full bg-blue-600 text-white font-bold text-lg py-3 rounded-lg hover:bg-blue-700 transition-all duration-300">Unlock Premium</button></div></div></div></section><ContactSection /></main>);

const AdvancedRealTimeChartWidget = memo(function AdvancedRealTimeChartWidget() {
    const container = useRef(null);
    useEffect(() => {
        if (!container.current || container.current.querySelector('script')) return;
        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = `
        {
          "autosize": true,
          "symbol": "BSE:SENSEX",
          "interval": "D",
          "timezone": "Asia/Kolkata",
          "theme": "dark",
          "style": "1",
          "locale": "en",
          "enable_publishing": false,
          "hide_side_toolbar": true,
          "allow_symbol_change": true,
          "withdateranges": true,
          "details": true,
          "backgroundColor": "#000000",
          "gridColor": "rgba(242, 242, 242, 0.06)"
        }`;
        container.current.appendChild(script);
    }, []);
    return (<div className="tradingview-widget-container" ref={container} style={{ height: "100%", width: "100%" }}><div className="tradingview-widget-container__widget" style={{ height: "100%", width: "100%" }}></div></div>);
});

const TopStoriesWidget = memo(function TopStoriesWidget() {
    const container = useRef(null);
    useEffect(() => {
        if (!container.current || container.current.querySelector('script')) return;
        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = `
        {
          "feedMode": "all_symbols",
          "colorTheme": "dark",
          "isTransparent": true,
          "displayMode": "regular",
          "width": "100%",
          "height": "100%",
          "locale": "in"
        }`;
        container.current.appendChild(script);
    }, []);
    return (<div className="tradingview-widget-container" ref={container} style={{ height: "100%", width: "100%" }}><div className="tradingview-widget-container__widget"></div></div>);
});

// --- DashboardOverview uses live data ---
const DashboardOverview=({user})=>{
    const { portfolio, loading, error } = usePortfolio();
    const { portfolioValue, todaysGainLoss, overallGainLoss } = portfolio.totals;

    const StatCard = ({ title, value, isProfit, isLoading }) => {
        const valueColor = isProfit === undefined ? 'text-white' : isProfit ? 'text-green-500' : 'text-red-500';
        return (
            <div className="card p-6">
                <h3 className="text-sm font-medium text-gray-400">{title}</h3>
                {isLoading ? (
                    <div className="mt-2 h-9 w-3/4 bg-gray-700 rounded animate-pulse"></div>
                ) : (
                    <p className={`text-3xl font-semibold mt-2 ${valueColor}`}>{formatCurrency(value)}</p>
                )}
            </div>
        );
    };

    return(
        <div>
            <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
            <p className="mt-2 text-gray-400">Welcome back, {user.displayName||user.email}.</p>
            <div className="mt-8 card p-0 h-[500px] overflow-hidden">
                <AdvancedRealTimeChartWidget />
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Portfolio Value" value={portfolioValue} isLoading={loading} />
                <StatCard title="Today's Gain/Loss" value={todaysGainLoss} isProfit={todaysGainLoss >= 0} isLoading={loading} />
                <StatCard title="Overall Gain/Loss" value={overallGainLoss} isProfit={overallGainLoss >= 0} isLoading={loading} />
            </div>
            {error && <div className="mt-4 text-center text-red-500 card p-4">{error}</div>}
            <div className="mt-8 card h-[550px]"><TopStoriesWidget /></div>
        </div>
    );
};

// --- PortfolioPage uses live data ---
const PortfolioPage=()=>{
    const { portfolio, loading, error } = usePortfolio();

    if (loading) {
        return (
            <div>
                <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
                <div className="mt-8 card overflow-x-auto">
                    <div className="p-8 text-center text-gray-400">Loading your holdings...</div>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div>
                <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
                <div className="mt-8 card p-8 text-center text-red-500">{error}</div>
            </div>
        );
    }

    if (portfolio.holdings.length === 0) {
        return (
            <div>
                <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
                <div className="mt-8 card p-8 text-center text-gray-400">
                    <p>You don't have any holdings yet.</p>
                    <p className="text-sm mt-2">An admin can add transactions for you via the Admin Panel.</p>
                </div>
            </div>
        );
    }

    return(
        <div>
            <h1 className="text-3xl font-bold text-white">Your Portfolio</h1>
            <div className="mt-8 card overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-700">
                        <tr>
                            <th className="p-4 font-semibold">Instrument</th>
                            <th className="p-4 font-semibold text-right">Units</th>
                            <th className="p-4 font-semibold text-right">Avg. Price</th>
                            <th className="p-4 font-semibold text-right">LTP</th>
                            <th className="p-4 font-semibold text-right">Current Value</th>
                            <th className="p-4 font-semibold text-right">P&L</th>
                        </tr>
                    </thead>
                    <tbody>
                        {portfolio.holdings.map(stock => {
                            const isProfit = stock.pnl >= 0;
                            return (
                                <tr key={stock.symbol} className="border-b border-gray-700 last:border-b-0">
                                    <td className="p-4 font-medium">
                                        <div>{stock.name}</div>
                                        <div className="text-xs text-gray-400">{stock.symbol}</div>
                                    </td>
                                    <td className="p-4 text-right">{stock.quantity.toFixed(4)}</td>
                                    <td className="p-4 text-right">{formatCurrency(stock.purchasePrice)}</td>
                                    <td className="p-4 text-right">{formatCurrency(stock.ltp)}</td>
                                    <td className="p-4 text-right">{formatCurrency(stock.currentValue)}</td>
                                    <td className={`p-4 font-semibold text-right ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                                        {isProfit ? '+' : ''}{formatCurrency(stock.pnl)}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const SettingsPage=({user})=>(<div><h1 className="text-3xl font-bold text-white">Settings</h1><div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8"><div className="md:col-span-1"><h3 className="text-lg font-semibold text-white">Profile Information</h3><p className="mt-1 text-sm text-gray-400">Update your account's profile information and email address.</p></div><div className="md:col-span-2 card p-6"><form className="space-y-4"><div><label className="block text-sm font-medium">Full Name</label><input type="text" defaultValue={user.displayName||''} className="mt-1 form-input" /></div><div><label className="block text-sm font-medium">Email Address</label><input type="email" defaultValue={user.email||''} className="mt-1 form-input" /></div><div className="text-right"><button type="submit" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">Save</button></div></form></div></div><div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-700 pt-8"><div className="md:col-span-1"><h3 className="text-lg font-semibold text-white">Subscription</h3><p className="mt-1 text-sm text-gray-400">Manage your subscription plan.</p></div><div className="md-col-span-2 card p-6 flex justify-between items-center"><div><p>You are currently on the <span className="font-bold text-blue-500 capitalize">{user.subscription} Plan</span>.</p></div><button className="bg-gray-700 text-white font-semibold px-4 py-2 rounded-lg hover:bg-gray-600">Manage Plan</button></div></div></div>);
const ResearchPage=()=>{const stockPicks=[{name:'Zenith Tech',sector:'IT',type:'Momentum Pick',potential:'15-20%',horizon:'3 Months'},{name:'Evergreen Solar',sector:'Renewable Energy',type:'Long-term Pick',potential:'50-60%',horizon:'2 Years'},{name:'Quantum Finserv',sector:'Financials',type:'Breakout Pick',potential:'25%',horizon:'6 Months'},];return(<div><h1 className="text-3xl font-bold text-white">Research & Picks</h1><div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{stockPicks.map(pick=>(<div key={pick.name} className="card p-6"><h3 className="text-xl font-bold text-white">{pick.name}</h3><p className="text-sm text-gray-400">{pick.sector}</p><div className="mt-4 bg-blue-900/30 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full inline-block">{pick.type}</div><div className="mt-4 pt-4 border-t border-gray-700"><p className="text-sm">Potential: <span className="font-semibold text-green-500">{pick.potential}</span></p><p className="text-sm">Horizon: <span className="font-semibold">{pick.horizon}</span></p></div></div>))}</div></div>);};
const DealsPage=()=>{const deals=[{name:'AeroLaunch Dynamics',type:'Pre-IPO',valuation:'₹500 Cr',min:'₹2,00,000'},{name:'Skyline Commercial Tower',type:'Fractional Real Estate',yield:'9.5%',min:'₹5,00,000'},];return(<div><h1 className="text-3xl font-bold text-white">Exclusive Deals</h1><div className="mt-8 space-y-6">{deals.map(deal=>(<div key={deal.name} className="card p-6 flex flex-col md:flex-row justify-between items-start md:items-center"><div><span className="text-xs font-bold uppercase text-blue-500">{deal.type}</span><h3 className="text-xl font-bold text-white mt-1">{deal.name}</h3><div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">{deal.valuation&&<span>Valuation: <span className="font-semibold">{deal.valuation}</span></span>}{deal.yield&&<span>Expected Yield: <span className="font-semibold">{deal.yield}</span></span>}<span>Min. Investment: <span className="font-semibold">{deal.min}</span></span></div></div><button className="mt-4 md:mt-0 bg-green-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-600 flex-shrink-0">View Opportunity</button></div>))}</div></div>);};
const EventsPage=()=>{const events=[{title:'Weekly Market Wrap-up',date:'August 22, 2025',time:'5:00 PM IST',type:'Live Webinar'},{title:'Decoding the IT Sector',date:'August 29, 2025',time:'6:00 PM IST',type:'Masterclass'},];return(<div><h1 className="text-3xl font-bold text-white">Live Events</h1><div className="mt-8 space-y-6">{events.map(event=>(<div key={event.title} className="card p-6 flex flex-col md:flex-row justify-between items-start md:items-center"><div><span className="text-xs font-bold uppercase text-blue-500">{event.type}</span><h3 className="text-xl font-bold text-white mt-1">{event.title}</h3><p className="text-sm text-gray-400 mt-2">{event.date} at {event.time}</p></div><button className="mt-4 md:mt-0 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">Register Now</button></div>))}</div></div>);};
const DematPage=()=>{const requiredDocs=["PAN Card","Aadhaar Card","Proof of Address (e.g., Passport, Voter ID)","Proof of Income (for derivatives trading)","Cancelled Cheque or Bank Statement","Signature on a plain paper"];return(<div><h1 className="text-3xl font-bold text-white">Open a Demat Account</h1><p className="mt-2 text-gray-400">To start investing in stocks and other market instruments, you need a Demat and Trading account. We've partnered with leading brokers to make this process seamless for you.</p><div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8"><div className="card p-6"><h2 className="text-2xl font-bold text-white">Anand Rathi</h2><p className="text-sm text-gray-400">A trusted name in full-service broking.</p><a href="https://anandrathi.com/start-investing?utm_campaign=homepage" target="_blank" rel="noopener noreferrer" className="mt-4 w-full block text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700">Register Now</a></div><div className="card p-6"><h2 className="text-2xl font-bold text-white">Axis Securities</h2><p className="text-sm text-gray-400">Backed by the reliability of Axis Bank.</p><a href="https://digitalaccount.axisdirect.in/register?utm_source=axisbank_site&utm_medium=banner&utm_campaign=account_opening&utm_content=super_options" target="_blank" rel="noopener noreferrer" className="mt-4 w-full block text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700">Register Now</a></div></div><div className="mt-12 card p-6"><h2 className="text-2xl font-bold text-white">Documents Required for KYC</h2><p className="mt-2 text-gray-400">Please keep the following documents ready for a smooth and fast account opening process.</p><ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">{requiredDocs.map(doc=>(<li key={doc} className="flex items-center"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" /><span>{doc}</span></li>))}</ul></div></div>);};
const PremiumLockOverlay=({onUnlockPremium})=>(<div className="relative"><div className="blur-md"><h1 className="text-3xl font-bold text-white">Exclusive Premium Content</h1><div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-50">{[...Array(3)].map((_,i)=>(<div key={i} className="card p-6"><div className="h-8 w-3/4 bg-gray-700 rounded"></div><div className="h-4 w-1/2 bg-gray-700 rounded mt-4"></div><div className="h-4 w-1/4 bg-blue-900/30 rounded-full mt-4"></div></div>))}</div></div><div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/70 backdrop-blur-sm rounded-lg"><DiamondIcon className="w-16 h-16 text-blue-500" /><h2 className="mt-4 text-2xl font-bold text-white">Unlock Premium Access</h2><p className="mt-2 text-gray-400">Upgrade your plan to view exclusive content.</p><button onClick={onUnlockPremium} className="mt-6 bg-blue-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-blue-700 transition-all">Upgrade to Premium</button></div></div>);

// --- MODIFIED COMPONENT: StockSelector with onMouseDown fix ---
const StockSelector = ({ onStockSelect, currentSearch, onClear }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    
    const debounceTimeout = useRef(null);
    const bookmarksRef = collection(db, "bookmarkedStocks");

    useEffect(() => {
        setSearchTerm(currentSearch);
    }, [currentSearch]);

    // Fetches saved bookmarks from Firestore
    const fetchBookmarks = useCallback(async () => {
        const querySnapshot = await getDocs(bookmarksRef);
        const savedBookmarks = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBookmarks(savedBookmarks);
    }, [bookmarksRef]);

    useEffect(() => {
        fetchBookmarks();
    }, [fetchBookmarks]);

    // Debounced API call to FMP for stock search (now includes crypto)
    useEffect(() => {
        if (searchTerm.length < 1) {
            setResults([]);
            return;
        }

        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        debounceTimeout.current = setTimeout(async () => {
            setIsLoading(true);
            try {
                // Modified API call to search stocks, ETFs, and crypto
                const response = await fetch(`https://financialmodelingprep.com/api/v3/search?query=${searchTerm}&limit=10&apikey=${FMP_API_KEY}`);
                if (response.ok) {
                    let data = await response.json();
                    // Filter for relevant asset types
                    data = data.filter(item => item.exchangeShortName === 'CRYPTO' || item.exchangeShortName === 'NSE' || item.exchangeShortName === 'BSE' || item.exchangeShortName === 'NASDAQ');
                    setResults(data);
                }
            } catch (error) {
                console.error("Failed to fetch assets:", error);
            }
            setIsLoading(false);
        }, 300);

        return () => clearTimeout(debounceTimeout.current);
    }, [searchTerm]);

    const handleSelectStock = (stock) => {
        onStockSelect(stock);
        setResults([]);
        setIsFocused(false);
    };

    const handleToggleBookmark = async (stock) => {
        const isBookmarked = bookmarks.some(b => b.symbol === stock.symbol);

        if (isBookmarked) {
            const q = query(bookmarksRef, where("symbol", "==", stock.symbol));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach(async (doc) => {
                await deleteDoc(doc.ref);
            });
        } else {
            await addDoc(bookmarksRef, { name: stock.name, symbol: stock.symbol });
        }
        fetchBookmarks();
    };

    const renderResults = () => {
        const listToShow = searchTerm.length > 0 ? results : bookmarks;
        
        if (isLoading) return <div className="p-3 text-sm text-gray-400">Searching...</div>;
        if (listToShow.length === 0 && searchTerm) return <div className="p-3 text-sm text-gray-400">No results found.</div>;
        if (listToShow.length === 0 && !searchTerm) return <div className="p-3 text-sm text-gray-400">No bookmarks yet. Search to add some.</div>;

        return listToShow.map(stock => {
            const isBookmarked = bookmarks.some(b => b.symbol === stock.symbol);
            return (
                <div key={stock.symbol} className="flex items-center justify-between p-3 hover:bg-blue-900/40 rounded-md cursor-pointer group">
                    <div onMouseDown={(e) => { e.preventDefault(); handleSelectStock(stock); }} className="flex-grow">
                        <p className="font-semibold text-white">{stock.name}</p>
                        <p className="text-sm text-gray-400">{stock.symbol}</p>
                    </div>
                    <button onMouseDown={(e) => { e.preventDefault(); handleToggleBookmark(stock); }} className="p-2 rounded-full hover:bg-gray-600">
                        {isBookmarked 
                            ? <BookmarkCheckIcon className="text-blue-400" /> 
                            : <BookmarkIcon className="text-gray-500 group-hover:text-gray-200" />
                        }
                    </button>
                </div>
            );
        });
    };

    return (
        <div className="relative w-full">
            <label htmlFor="symbol-search" className="block text-sm font-medium text-gray-400">Stock / Crypto</label>
            <input
                id="symbol-search"
                type="text"
                className="form-input mt-1"
                placeholder="Search (e.g., AAPL, RELIANCE.NS, BTCUSD)"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); if(!e.target.value) onClear(); }}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                required
                autoComplete="off"
            />
            {isFocused && (
                <div className="absolute top-full mt-2 w-full max-h-80 overflow-y-auto bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-10 p-2">
                    <h3 className="px-3 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        {searchTerm.length > 0 ? 'Search Results' : 'Bookmarked Stocks'}
                    </h3>
                    {renderResults()}
                </div>
            )}
        </div>
    );
};

// --- MODIFIED COMPONENT: TransactionManagerModal with Sell Option ---
const TransactionManagerModal = ({ user, onClose, onTransactionAdd }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [selectedStock, setSelectedStock] = useState(null);
    const [searchDisplay, setSearchDisplay] = useState('');
    const formRef = useRef(null);

    useEffect(() => {
        const fetchTransactions = async () => {
            if (!user) return;
            setLoading(true);
            const transactionsRef = collection(db, "users", user.id, "transactions");
            const q = query(transactionsRef, orderBy("date", "desc"));
            const querySnapshot = await getDocs(q);
            setTransactions(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };
        fetchTransactions();
    }, [user]);

    const handleStockSelection = (stock) => {
        setSelectedStock(stock);
        if (stock) {
            setSearchDisplay(`${stock.name} (${stock.symbol})`);
        }
    };

    const handleLogTransaction = async (type) => {
        const { quantity, price } = formRef.current.elements;
        
        if (!selectedStock) {
            setMessage("Please search and select an asset.");
            return;
        }
        if (!quantity.value || !price.value) {
            setMessage("Please enter quantity and price.");
            return;
        }
        
        const newTransaction = {
            type: type, // 'buy' or 'sell'
            symbol: selectedStock.symbol,
            quantity: Number(quantity.value),
            price: Number(price.value),
            date: serverTimestamp()
        };
        
        try {
            const transactionsRef = collection(db, "users", user.id, "transactions");
            const docRef = await addDoc(transactionsRef, newTransaction);
            setTransactions(prev => [{ id: docRef.id, ...newTransaction, date: { seconds: Date.now()/1000 } }, ...prev]);
            setMessage(`Successfully logged ${type.toUpperCase()} of ${quantity.value} ${selectedStock.symbol}.`);
            onTransactionAdd(); // This will trigger a portfolio recalculation
            
            // Reset form fields
            formRef.current.reset();
            setSelectedStock(null);
            setSearchDisplay('');

        } catch (error) {
            console.error("Error adding transaction:", error);
            setMessage("Failed to log transaction.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-4xl relative border border-gray-700">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button>
                <h2 className="text-2xl font-bold text-white mb-6">Manage Transactions for <span className="text-blue-400">{user.name || user.email}</span></h2>
                
                <div className="card p-6 mb-6">
                    <h3 className="text-xl font-semibold text-white">Log New Trade</h3>
                    <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4 items-end">
                        <div className="md:col-span-2">
                           <StockSelector onStockSelect={handleStockSelection} currentSearch={searchDisplay} onClear={() => { setSelectedStock(null); setSearchDisplay(''); }} />
                        </div>
                        <div>
                            <label htmlFor="quantity" className="block text-sm font-medium text-gray-400">Quantity</label>
                            <input type="number" step="any" id="quantity" name="quantity" className="form-input mt-1" placeholder="10" />
                        </div>
                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-gray-400">Price per Unit (₹)</label>
                            <input type="number" step="any" id="price" name="price" className="form-input mt-1" placeholder="2850.50" />
                        </div>
                        <div className="flex space-x-2">
                            <button type="button" onClick={() => handleLogTransaction('buy')} className="w-full bg-green-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-green-700 h-11">Buy</button>
                            <button type="button" onClick={() => handleLogTransaction('sell')} className="w-full bg-red-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-700 h-11">Sell</button>
                        </div>
                    </form>
                    {message && <p className="mt-4 text-center text-sm">{message}</p>}
                </div>

                <h3 className="text-xl font-semibold text-white mb-4">Transaction History</h3>
                <div className="max-h-64 overflow-y-auto">
                    {loading ? <p>Loading history...</p> : transactions.length === 0 ? <p>No transactions found.</p> : (
                        <table className="w-full text-left">
                            <thead className="bg-gray-700 sticky top-0">
                                <tr>
                                    <th className="p-3 font-semibold text-sm">Date</th>
                                    <th className="p-3 font-semibold text-sm">Type</th>
                                    <th className="p-3 font-semibold text-sm">Symbol</th>
                                    <th className="p-3 font-semibold text-sm text-right">Quantity</th>
                                    <th className="p-3 font-semibold text-sm text-right">Price</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id} className="border-b border-gray-700 last:border-b-0">
                                        <td className="p-3 text-sm">{tx.date ? new Date(tx.date.seconds * 1000).toLocaleDateString() : 'Just now'}</td>
                                        <td className={`p-3 text-sm font-bold capitalize ${tx.type === 'buy' ? 'text-green-400' : 'text-red-400'}`}>{tx.type}</td>
                                        <td className="p-3 text-sm">{tx.symbol}</td>
                                        <td className="p-3 text-sm text-right">{tx.quantity}</td>
                                        <td className="p-3 text-sm text-right">{formatCurrency(tx.price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};


// --- AdminPanel now includes the TransactionManagerModal ---
const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [managingUser, setManagingUser] = useState(null);

    const fetchUsers = useCallback(async () => {
        // No need to set loading true here if it's just a background refresh
        try {
            const usersRef = collection(db, "users");
            const querySnapshot = await getDocs(usersRef);
            const usersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(usersList);
            // Re-apply search filter after fetching new data
            const lowercasedTerm = searchTerm.toLowerCase();
             if (!lowercasedTerm) {
                setFilteredUsers(usersList);
            } else {
                 const filtered = usersList.filter(user => 
                    user.name?.toLowerCase().includes(lowercasedTerm) ||
                    user.email?.toLowerCase().includes(lowercasedTerm) ||
                    user.dematId?.toLowerCase().includes(lowercasedTerm)
                );
                setFilteredUsers(filtered);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            setMessage("Failed to fetch users.");
        }
        setLoading(false);
    }, [searchTerm]);

    useEffect(() => {
        setLoading(true);
        fetchUsers();
    }, [fetchUsers]);

    useEffect(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        if (!lowercasedTerm) {
            setFilteredUsers(users);
            return;
        }
        const filtered = users.filter(user => 
            user.name?.toLowerCase().includes(lowercasedTerm) ||
            user.email?.toLowerCase().includes(lowercasedTerm) ||
            user.dematId?.toLowerCase().includes(lowercasedTerm)
        );
        setFilteredUsers(filtered);
    }, [searchTerm, users]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
            <p className="mt-2 text-gray-400">Manage users and their data.</p>
            
            {message && <p className="mt-4 text-center p-4 card">{message}</p>}

            <div className="mt-8 card p-6">
                <h2 className="text-xl font-semibold text-white">User Management</h2>
                <div className="mt-4">
                    <input
                        type="text"
                        placeholder="Search by Name, Email, or Demat ID..."
                        className="form-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="mt-6 overflow-x-auto">
                    {loading ? (
                        <p className="text-center text-gray-400">Loading users...</p>
                    ) : (
                        <table className="w-full text-left">
                            <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-4 font-semibold">Name</th>
                                    <th className="p-4 font-semibold">Email</th>
                                    <th className="p-4 font-semibold">Demat ID</th>
                                    <th className="p-4 font-semibold text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="border-b border-gray-700 last:border-b-0">
                                        <td className="p-4">{user.name || 'N/A'}</td>
                                        <td className="p-4">{user.email}</td>
                                        <td className="p-4">{user.dematId || 'N/A'}</td>
                                        <td className="p-4 space-x-2 text-center">
                                            <button 
                                                onClick={() => setManagingUser(user)}
                                                className="px-3 py-1 text-sm font-semibold rounded bg-gray-600 hover:bg-gray-700"
                                            >
                                                Manage
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
            
            {managingUser && (
                <TransactionManagerModal 
                    user={managingUser} 
                    onClose={() => setManagingUser(null)}
                    onTransactionAdd={fetchUsers}
                />
            )}
        </div>
    );
};


// --- DashboardPage now provides portfolio data to its children ---
const DashboardPage=({user,activeTab,setActiveTab,onUnlockPremium, onLogoutClick})=>{
    const isPremium=user.subscription==='premium';
    const isAdmin=user.role==='admin';
    
    const renderContent=()=>{
        switch(activeTab){
            case 'overview':return <DashboardOverview user={user} />;
            case 'portfolio':return <PortfolioPage />;
            case 'research':return isPremium?<ResearchPage />:<PremiumLockOverlay onUnlockPremium={onUnlockPremium} />;
            case 'deals':return isPremium?<DealsPage />:<PremiumLockOverlay onUnlockPremium={onUnlockPremium} />;
            case 'events':return isPremium?<EventsPage />:<PremiumLockOverlay onUnlockPremium={onUnlockPremium} />;
            case 'demat':return <DematPage />;
            case 'settings':return <SettingsPage user={user} />;
            case 'admin':return isAdmin?<AdminPanel />:null;
            default:return <DashboardOverview user={user} />;
        }
    };
    
    const NavItem=({tabName,icon,label,isPremiumFeature=false})=>(
        <button onClick={()=>setActiveTab(tabName)} className={`flex items-center justify-between w-full text-left px-4 py-3 rounded-lg transition-colors ${activeTab===tabName?'bg-blue-900/40 text-blue-400 font-semibold':'hover:bg-gray-700/50 text-gray-300'}`}>
            <div className="flex items-center">{icon}<span className="ml-3">{label}</span></div>
            {isPremiumFeature&&!isPremium&&(<span className="text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full">Premium</span>)}
        </button>
    );
    
    return(
        <div className="w-full px-6 py-8">
            <div className="flex flex-col md:flex-row gap-8">
                <aside className="hidden md:block w-full md:w-64 flex-shrink-0">
                    <nav className="space-y-2 flex flex-col h-full">
                        <div className="flex-grow">
                            <NavItem tabName="overview" icon={<HomeIcon className="w-6 h-6"/>} label="Overview" />
                            <NavItem tabName="portfolio" icon={<BriefcaseIcon className="w-6 h-6"/>} label="Portfolio" />
                            <NavItem tabName="demat" icon={<UserPlusIcon className="w-6 h-6"/>} label="Demat Accounts" />
                            <NavItem tabName="research" icon={<BarChartIcon className="w-6 h-6"/>} label="Research & Picks" isPremiumFeature={true} />
                            <NavItem tabName="deals" icon={<ZapIcon className="w-6 h-6"/>} label="Exclusive Deals" isPremiumFeature={true} />
                            <NavItem tabName="events" icon={<CalendarIcon className="w-6 h-6"/>} label="Live Events" isPremiumFeature={true} />
                            <NavItem tabName="settings" icon={<SettingsIcon className="w-6 h-6"/>} label="Settings" />
                            {isAdmin&&<NavItem tabName="admin" icon={<ShieldIcon className="w-6 h-6"/>} label="Admin Panel" />}
                        </div>
                        <div className="mt-6">
                            <button onClick={onLogoutClick} className="flex items-center w-full text-left px-4 py-3 rounded-lg transition-colors text-red-400 hover:bg-red-900/40 hover:text-red-300">
                                <LogOutIcon className="w-6 h-6" /><span className="ml-3">Logout</span>
                            </button>
                        </div>
                    </nav>
                </aside>
                <main className="flex-grow">{renderContent()}</main>
            </div>
        </div>
    );
};

const AuthModal=({isOpen,onClose,onSwitch,type,handleAuth,handleGoogleSignIn})=>{const [error,setError]=useState('');if(!isOpen)return null;const isLogin=type==='login';const handleSubmit=async(e)=>{e.preventDefault();setError('');const email=e.target.email.value;const password=e.target.password.value;const name=isLogin?null:e.target.name.value;try{await handleAuth(type,email,password,name);}catch(err){setError(err.message);}};return(<div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"><div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md relative border border-gray-700"><button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button><h2 className="text-2xl font-bold text-center text-white mb-6">{isLogin?'Log In':'Create Account'}</h2><form onSubmit={handleSubmit}><div className="space-y-4">{!isLogin&&(<div><label className="block text-sm font-medium text-gray-300">Full Name</label><input name="name" type="text" required className="form-input" /></div>)}<div><label className="block text-sm font-medium text-gray-300">Email Address</label><input name="email" type="email" required className="form-input" /></div><div><label className="block text-sm font-medium text-gray-300">Password</label><input name="password" type="password" required className="form-input" /></div></div>{error&&<p className="mt-4 text-sm text-red-500 text-center">{error}</p>}<button type="submit" className="mt-8 w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all duration-300">{isLogin?'Log In':'Sign Up'}</button></form><div className="relative my-6"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-600"></div></div><div className="relative flex justify-center text-sm"><span className="bg-gray-800 px-2 text-gray-400">OR</span></div></div><button onClick={handleGoogleSignIn} type="button" className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-600 rounded-lg text-gray-200 hover:bg-gray-700 transition-colors font-semibold"><GoogleIcon />Continue with Google</button><p className="text-center text-sm text-gray-400 mt-6">{isLogin?"Don't have an account?":"Already have an account?"} <button onClick={onSwitch} className="font-semibold text-blue-400 hover:underline">{isLogin?'Sign Up':'Log In'}</button></p></div></div>);};
const PaymentModal=({isOpen,onClose,onPaymentSuccess})=>{const [step,setStep]=useState(1);useEffect(()=>{if(isOpen)setStep(1);},[isOpen]);const handleConfirm=()=>{setStep(2);setTimeout(()=>setStep(3),2000);};const handleCloseAndSuccess=()=>{onPaymentSuccess();onClose();}
if(!isOpen)return null;return(<div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"><div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md relative text-center border border-gray-700"><button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button>{step===1&&(<><h2 className="text-2xl font-bold text-white mb-2">Confirm Your Plan</h2><p className="text-gray-400 mb-6">You are about to unlock SmartInvestra Premium.</p><div className="bg-blue-900/20 rounded-lg p-4 mb-6"><p className="text-lg font-semibold text-blue-300">First Month Special</p><p className="text-4xl font-extrabold text-blue-400 mt-2">₹499</p></div><p className="text-sm text-gray-500 mb-6">This is a mock payment flow.</p><button onClick={handleConfirm} className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition-all">Proceed to Pay (Mock)</button></>)}{step===2&&(<><div className="flex justify-center items-center mb-4"><div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div></div><h2 className="text-2xl font-bold text-white">Processing Payment...</h2><p className="text-gray-400 mt-2">Please do not close this window.</p></>)}{step===3&&(<><CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-4"/><h2 className="text-2xl font-bold text-white">Payment Successful!</h2><p className="text-gray-400 mt-2 mb-6">Welcome to Premium!</p><button onClick={handleCloseAndSuccess} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all">Go to Dashboard</button></>)}</div></div>);};

// --- MAIN APP COMPONENT ---
export default function App() {
    const [page, setPage] = useState('landing');
    const [user, setUser] = useState(null);
    const [authModal, setAuthModal] = useState({ isOpen: false, type: 'login' });
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [dashboardTab, setDashboardTab] = useState('overview');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.add('dark'); // Always dark mode
    }, []);

    const generateDematId = () => `SI${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userDocRef = doc(db, "users", user.uid);
                const userDoc = await getDoc(userDocRef);
                if (userDoc.exists()) {
                    setUser({ uid: user.uid, ...user.providerData[0], ...userDoc.data() });
                } else {
                    const userData = {
                        name: user.displayName,
                        email: user.email,
                        subscription: 'free',
                        role: 'user',
                        dematId: generateDematId()
                    };
                    await setDoc(userDocRef, userData);
                    setUser({ uid: user.uid, ...user.providerData[0], ...userData });
                }
                setPage('dashboard');
            } else {
                setUser(null);
                setPage('landing');
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);
    
    const handleEmailPasswordAuth = async (type, email, password, name) => {
        if (type === 'signup') {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            await setDoc(doc(db, "users", userCredential.user.uid), {
                name: name,
                email: email,
                subscription: 'free',
                role: 'user',
                dematId: generateDematId()
            });
            setAuthModal({ isOpen: false, type: 'login' });
        } else {
            await signInWithEmailAndPassword(auth, email, password);
            setAuthModal({ isOpen: false, type: 'login' });
        }
    };

    const handleGoogleSignIn = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            setAuthModal({ isOpen: false, type: 'login' });
        } catch (error) {
            console.error("Google Sign-In Error:", error);
        }
    };

    const handleLogout = async () => {
        await signOut(auth);
    };

    const handleUnlockPremium = () => { if (user) { setPaymentModalOpen(true); } else { setAuthModal({ isOpen: true, type: 'login' }); } };
    
    const handlePaymentSuccess = async () => {
        if (user) {
            const userDocRef = doc(db, "users", user.uid);
            await updateDoc(userDocRef, {
                subscription: 'premium'
            });
            const updatedUserDoc = await getDoc(userDocRef);
            setUser({ ...user, ...updatedUserDoc.data() });
            console.log("User subscription updated to premium!");
        }
    };

    if (isLoading) {
        return <div className="bg-black min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div></div>;
    }

    return (
        <div className="bg-black text-gray-300 min-h-screen flex flex-col">
            <style>{`.form-input { @apply mt-1 block w-full px-3 py-2 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-gray-700 text-white; } .card { @apply bg-gray-900 rounded-xl shadow-lg border border-gray-700; }`}</style>
            <Header 
                user={user}
                onLoginClick={() => setAuthModal({ isOpen: true, type: 'login' })}
                onSignupClick={() => setAuthModal({ isOpen: true, type: 'signup' })}
                setPage={setPage}
                onLogoutClick={handleLogout}
                dashboardTab={dashboardTab}
                setDashboardTab={setDashboardTab}
            />
            
            <main className="flex-grow">
                {page === 'landing' && <LandingPage onUnlockPremium={handleUnlockPremium} />}
                {page === 'dashboard' && user && (
                    <PortfolioProvider user={user}>
                        <DashboardPage 
                            user={user} 
                            activeTab={dashboardTab} 
                            setActiveTab={setDashboardTab} 
                            onUnlockPremium={handleUnlockPremium} 
                            onLogoutClick={handleLogout} 
                        />
                    </PortfolioProvider>
                )}
            </main>

            <Footer />

            <AuthModal 
                isOpen={authModal.isOpen}
                type={authModal.type}
                onClose={() => setAuthModal({ ...authModal, isOpen: false })}
                onSwitch={() => setAuthModal({ ...authModal, type: authModal.type === 'login' ? 'signup' : 'login' })}
                handleAuth={handleEmailPasswordAuth}
                handleGoogleSignIn={handleGoogleSignIn}
            />

            <PaymentModal
                isOpen={paymentModalOpen}
                onClose={() => setPaymentModalOpen(false)}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </div>
    );
}
