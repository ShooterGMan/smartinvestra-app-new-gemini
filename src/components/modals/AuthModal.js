import React, { useState } from 'react';
import { XIcon, GoogleIcon } from '../../icons/Icons';

const AuthModal = ({ isOpen, onClose, onSwitch, type, handleAuth, handleGoogleSignIn }) => {
    const [error, setError] = useState('');

    if (!isOpen) {
        return null;
    }

    const isLogin = type === 'login';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const email = e.target.email.value;
        const password = e.target.password.value;
        const name = isLogin ? null : e.target.name.value;
        try {
            await handleAuth(type, email, password, name);
        } catch (err) {
            setError(err.message.replace('Firebase: ', ''));
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md relative border border-gray-700">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button>
                <h2 className="text-2xl font-bold text-center text-white mb-6">{isLogin ? 'Log In' : 'Create Account'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Full Name</label>
                                <input name="name" type="text" required className="form-input" />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Email Address</label>
                            <input name="email" type="email" required className="form-input" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Password</label>
                            <input name="password" type="password" required className="form-input" />
                        </div>
                    </div>
                    {error && <p className="mt-4 text-sm text-red-500 text-center">{error}</p>}
                    <button type="submit" className="mt-8 w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all duration-300">
                        {isLogin ? 'Log In' : 'Sign Up'}
                    </button>
                </form>
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-600"></div></div>
                    <div className="relative flex justify-center text-sm"><span className="bg-gray-800 px-2 text-gray-400">OR</span></div>
                </div>
                <button onClick={handleGoogleSignIn} type="button" className="w-full flex justify-center items-center gap-3 py-3 px-4 border border-gray-600 rounded-lg text-gray-200 hover:bg-gray-700 transition-colors font-semibold">
                    <GoogleIcon />Continue with Google
                </button>
                <p className="text-center text-sm text-gray-400 mt-6">
                    {isLogin ? "Don't have an account?" : "Already have an account?"} <button onClick={onSwitch} className="font-semibold text-blue-400 hover:underline">{isLogin ? 'Sign Up' : 'Log In'}</button>
                </p>
            </div>
        </div>
    );
};

export default AuthModal;