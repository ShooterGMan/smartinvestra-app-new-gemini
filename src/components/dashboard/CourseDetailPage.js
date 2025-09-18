import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, doc, getDoc, collection, getDocs, query, orderBy, documentId } from '../../config/firebase';
import { PlayCircleIcon } from '../../icons/Icons';
import { useAuth } from '../../context/AuthContext'; // <-- Import useAuth
import PremiumLockOverlay from './PremiumLockOverlay'; // <-- Import the lock overlay

const CourseDetailPage = ({ onUnlockPremium }) => { // <-- Accept the unlock premium function as a prop
    const { courseId } = useParams();
    const { user } = useAuth(); // <-- Get the user from our context
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourseData = async () => { /* ... same as before ... */ };
        fetchCourseData();
    }, [courseId]);

    if (loading) return <p>Loading course...</p>;
    if (!course) return <p>Course not found.</p>;

    // --- NEW: Access Control Logic ---
    const isPremiumUser = user?.subscription === 'premium';
    if (course.isPremium && !isPremiumUser) {
        return (
            <div>
                <Link to="/learn" className="text-sm text-blue-400 hover:underline">&larr; Back to Learning Hub</Link>
                <h1 className="text-4xl font-bold text-white mt-2">{course.title}</h1>
                <p className="mt-2 text-lg text-gray-400">{course.description}</p>
                <div className="mt-8 relative">
                    <PremiumLockOverlay onUnlockPremium={onUnlockPremium} />
                </div>
            </div>
        );
    }

    return (
        <div>
            <Link to="/learn" className="text-sm text-blue-400 hover:underline">&larr; Back to Learning Hub</Link>
            <h1 className="text-4xl font-bold text-white mt-2">{course.title}</h1>
            <p className="mt-2 text-lg text-gray-400">{course.description}</p>
            <div className="mt-8 card">
                {/* ... The lesson list ul is the same as before ... */}
            </div>
        </div>
    );
};

export default CourseDetailPage;