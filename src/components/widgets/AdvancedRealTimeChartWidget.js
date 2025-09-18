import React, { useEffect, useRef, memo } from 'react';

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

export default AdvancedRealTimeChartWidget;