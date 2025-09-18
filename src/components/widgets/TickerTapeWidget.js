import React, { useEffect, useRef, memo } from 'react';

const TickerTapeWidget = memo(function TickerTapeWidget() {
    const container = useRef(null);
    useEffect(() => {
        if (!container.current || container.current.querySelector('script')) return;
        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
        script.type = "text/javascript";
        script.async = true;
        const config = { "symbols": [{ "description": "SENSEX", "proName": "BSE:SENSEX" }, { "description": "NIFTY 50", "proName": "NSE:NIFTY50" }, { "proName": "NASDAQ:AAPL", "title": "Apple" }, { "proName": "NASDAQ:GOOGL", "title": "Google" }, { "proName": "NASDAQ:MSFT", "title": "Microsoft" }, { "description": "USD/INR", "proName": "FX_IDC:USDINR" }], "showSymbolLogo": true, "colorTheme": "dark", "isTransparent": true, "displayMode": "adaptive", "locale": "in" };
        script.innerHTML = JSON.stringify(config);
        container.current.appendChild(script);
    }, []);
    return (<div className="tradingview-widget-container" ref={container}><div className="tradingview-widget-container__widget"></div></div>);
});

export default TickerTapeWidget;