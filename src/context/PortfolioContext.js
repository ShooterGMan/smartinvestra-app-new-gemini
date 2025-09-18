import React, { createContext, useContext } from 'react';
import usePortfolioData from '../hooks/usePortfolioData';

const PortfolioContext = createContext();

export const usePortfolio = () => {
    return useContext(PortfolioContext);
};

export const PortfolioProvider = ({ children, user, portfolioVersion }) => {
    const portfolioData = usePortfolioData(user, portfolioVersion);
    return (
        <PortfolioContext.Provider value={portfolioData}>
            {children}
        </PortfolioContext.Provider>
    );
};