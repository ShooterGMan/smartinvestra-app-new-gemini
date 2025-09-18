import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../../config/firebase';

const EventsPage = ({ dataVersion }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, "liveEvents"));
            setEvents(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };
        fetchEvents();
    }, [dataVersion]);

    return(
        <div>
            <h1 className="text-3xl font-bold text-white">Live Events</h1>
            {loading ? <p className="mt-8">Loading events...</p> : (
                <div className="mt-8 space-y-6">
                    {events.map(event => (
                        <div key={event.id} className="card p-6 flex flex-col md:flex-row justify-between items-start md:items-center">
                            <div>
                                <span className="text-xs font-bold uppercase text-blue-500">{event.type}</span>
                                <h3 className="text-xl font-bold text-white mt-1">{event.title}</h3>
                                <p className="text-sm text-gray-400 mt-2">{event.date} at {event.time}</p>
                            </div>
                            <button className="mt-4 md:mt-0 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700">Register Now</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EventsPage;