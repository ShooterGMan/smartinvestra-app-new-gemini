import React from 'react';
import { CheckCircleIcon } from '../../icons/Icons';

const DematPage = () => {
    const requiredDocs = [
        "PAN Card", 
        "Aadhaar Card", 
        "Proof of Address (e.g., Passport, Voter ID)", 
        "Proof of Income (for derivatives trading)", 
        "Cancelled Cheque or Bank Statement", 
        "Signature on a plain paper"
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Open a Demat Account</h1>
            <p className="mt-2 text-gray-400">To start investing in stocks and other market instruments, you need a Demat and Trading account. We've partnered with leading brokers to make this process seamless for you.</p>
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="card p-6">
                    <h2 className="text-2xl font-bold text-white">Anand Rathi</h2>
                    <p className="text-sm text-gray-400">A trusted name in full-service broking.</p>
                    <a href="https://anandrathi.com/" target="_blank" rel="noopener noreferrer" className="mt-4 w-full block text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700">Register Now</a>
                </div>
                <div className="card p-6">
                    <h2 className="text-2xl font-bold text-white">Axis Securities</h2>
                    <p className="text-sm text-gray-400">Backed by the reliability of Axis Bank.</p>
                    <a href="https://digitalaccount.axisdirect.in/" target="_blank" rel="noopener noreferrer" className="mt-4 w-full block text-center bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700">Register Now</a>
                </div>
            </div>
            <div className="mt-12 card p-6">
                <h2 className="text-2xl font-bold text-white">Documents Required for KYC</h2>
                <p className="mt-2 text-gray-400">Please keep the following documents ready for a smooth and fast account opening process.</p>
                <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {requiredDocs.map(doc => (
                        <li key={doc} className="flex items-center">
                            <CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                            <span>{doc}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
export default DematPage;