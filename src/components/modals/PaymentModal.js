import React, { useState, useEffect } from 'react';
import { XIcon, CheckCircleIcon } from '../../icons/Icons';

const PaymentModal = ({ isOpen, onClose, onPaymentSuccess }) => {
    const [step, setStep] = useState(1);

    useEffect(() => {
        if (isOpen) {
            setStep(1);
        }
    }, [isOpen]);

    const handleConfirm = () => {
        setStep(2);
        setTimeout(() => setStep(3), 2000);
    };

    const handleCloseAndSuccess = () => {
        onPaymentSuccess();
        onClose();
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-xl shadow-2xl p-8 w-full max-w-md relative text-center border border-gray-700">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white"><XIcon /></button>
                {step === 1 && (
                    <>
                        <h2 className="text-2xl font-bold text-white mb-2">Confirm Your Plan</h2>
                        <p className="text-gray-400 mb-6">You are about to unlock SmartInvestra Premium.</p>
                        <div className="bg-blue-900/20 rounded-lg p-4 mb-6">
                            <p className="text-lg font-semibold text-blue-300">First Month Special</p>
                            <p className="text-4xl font-extrabold text-blue-400 mt-2">₹499</p>
                        </div>
                        <p className="text-sm text-gray-500 mb-6">This is a mock payment flow.</p>
                        <button onClick={handleConfirm} className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition-all">Proceed to Pay (Mock)</button>
                    </>
                )}
                {step === 2 && (
                    <>
                        <div className="flex justify-center items-center mb-4">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                        <h2 className="text-2xl font-bold text-white">Processing Payment...</h2>
                        <p className="text-gray-400 mt-2">Please do not close this window.</p>
                    </>
                )}
                {step === 3 && (
                    <>
                        <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-white">Payment Successful!</h2>
                        <p className="text-gray-400 mt-2 mb-6">Welcome to Premium!</p>
                        <button onClick={handleCloseAndSuccess} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-all">Go to Dashboard</button>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentModal;