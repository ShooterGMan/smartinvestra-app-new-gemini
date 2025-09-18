import React from 'react';

const Footer = () => (
    <footer className="bg-black text-white">
        <div className="w-full px-6 py-12 text-center border-t border-gray-800">
            <p>&copy; {new Date().getFullYear()} SmartInvestra. All Rights Reserved.</p>
            <p className="mt-2 text-sm text-gray-400">Disclaimer: Investments are subject to market risks. Please read all scheme-related documents carefully before investing.</p>
        </div>
    </footer>
);

export default Footer;