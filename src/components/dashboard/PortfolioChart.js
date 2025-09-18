import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Line } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
);

const PortfolioChart = ({ user }) => {
    const [chartData, setChartData] = useState(null);

    useEffect(() => {
        const fetchSnapshots = async () => {
            if (!user) return;

            const snapshotsRef = collection(db, "users", user.uid, "snapshots");
            const q = query(snapshotsRef, orderBy("date", "asc"), limit(30)); // Get last 30 days
            
            try {
                const querySnapshot = await getDocs(q);
                const snapshots = querySnapshot.docs.map(doc => doc.data());

                if (snapshots.length > 1) {
                    const labels = snapshots.map(s => new Date(s.date.seconds * 1000).toLocaleDateString());
                    const dataPoints = snapshots.map(s => s.portfolioValue);
                    
                    setChartData({
                        labels: labels,
                        datasets: [
                            {
                                label: 'Portfolio Value',
                                data: dataPoints,
                                fill: true,
                                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                borderColor: 'rgba(59, 130, 246, 1)',
                                tension: 0.1,
                            },
                        ],
                    });
                }
            } catch (error) {
                console.error("Error fetching portfolio snapshots:", error);
            }
        };

        fetchSnapshots();
    }, [user]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { ticks: { color: '#9ca3af' } },
            y: { ticks: { color: '#9ca3af' } }
        }
    };

    if (!chartData) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500">
                Not enough data to display chart. Check back tomorrow!
            </div>
        );
    }

    return <Line options={options} data={chartData} />;
};

export default PortfolioChart;