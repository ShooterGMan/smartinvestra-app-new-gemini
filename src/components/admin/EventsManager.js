import React, { useState, useEffect, useCallback } from 'react';
import { db, collection, getDocs, doc, setDoc, deleteDoc } from '../../config/firebase';
import { EditIcon, TrashIcon } from '../../icons/Icons';

const EventsManager = ({ onDataChange }) => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState('Live Webinar');

    const fetchEvents = useCallback(async () => {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, "liveEvents"));
        setEvents(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
    }, []);

    useEffect(() => { fetchEvents(); }, [fetchEvents]);

    const resetForm = () => {
        setTitle(''); setDate(''); setTime(''); setType('Live Webinar');
        setEditingEvent(null); setIsFormVisible(false);
    };

    const handleStartEdit = (event) => {
        setEditingEvent(event);
        setTitle(event.title);
        setDate(event.date);
        setTime(event.time);
        setType(event.type);
        setIsFormVisible(true);
    };

    const handleDelete = async (eventId) => {
        if (window.confirm("Are you sure you want to delete this event?")) {
            await deleteDoc(doc(db, "liveEvents", eventId));
            fetchEvents();
            onDataChange();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const eventId = editingEvent ? editingEvent.id : doc(collection(db, "liveEvents")).id;
        const data = { title, date, time, type };
        await setDoc(doc(db, "liveEvents", eventId), data);
        resetForm();
        fetchEvents();
        onDataChange();
    };
    
    return (
        <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Manage Live Events</h2>
                <button onClick={() => { isFormVisible ? resetForm() : setIsFormVisible(true) }} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                    {isFormVisible ? 'Cancel' : '+ Add New Event'}
                </button>
            </div>

            {isFormVisible && (
                <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg mb-6 space-y-4 animate-fade-in">
                    <h3 className="text-lg text-white">{editingEvent ? 'Edit Event' : 'Create New Event'}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Event Title" value={title} onChange={e => setTitle(e.target.value)} className="form-input" required />
                        <select value={type} onChange={e => setType(e.target.value)} className="form-input">
                            <option>Live Webinar</option>
                            <option>Masterclass</option>
                            <option>Investor Meetup</option>
                        </select>
                        <input type="text" placeholder="Date (e.g., September 30, 2025)" value={date} onChange={e => setDate(e.target.value)} className="form-input" required />
                        <input type="text" placeholder="Time (e.g., 5:00 PM IST)" value={time} onChange={e => setTime(e.target.value)} className="form-input" required />
                    </div>
                    <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded">
                        {editingEvent ? 'Update Event' : 'Save New Event'}
                    </button>
                </form>
            )}

            {loading ? <p>Loading events...</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-gray-700">
                           <tr>
                               <th className="p-3 font-semibold">Title</th>
                               <th className="p-3 font-semibold">Type</th>
                               <th className="p-3 font-semibold">Date</th>
                               <th className="p-3 font-semibold">Time</th>
                               <th className="p-3 font-semibold text-center">Actions</th>
                           </tr>
                        </thead>
                        <tbody>
                            {events.map(event => (
                                <tr key={event.id} className="border-b border-gray-700 last:border-b-0">
                                   <td className="p-3">{event.title}</td>
                                   <td className="p-3"><span className="text-xs font-bold uppercase text-blue-400">{event.type}</span></td>
                                   <td className="p-3">{event.date}</td>
                                   <td className="p-3">{event.time}</td>
                                   <td className="p-3 text-center">
                                        <div className="flex justify-center items-center space-x-4">
                                            <button onClick={() => handleStartEdit(event)} className="text-gray-400 hover:text-blue-400"><EditIcon className="w-5 h-5" /></button>
                                            <button onClick={() => handleDelete(event.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-5 h-5" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default EventsManager;