import React, { useEffect, useRef, memo } from 'react';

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

export default TopStoriesWidget;