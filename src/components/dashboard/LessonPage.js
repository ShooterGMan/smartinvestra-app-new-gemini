import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, doc, getDoc, setDoc, updateDoc, increment } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { CheckCircleIcon } from '../../icons/Icons';

const LessonPage = () => {
    const { courseId, lessonId } = useParams();
    const { user, refetchUser } = useAuth(); // Get user and refetch function from context

    const [lesson, setLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isCompleted, setIsCompleted] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchLessonData = async () => {
            if (!user || !courseId || !lessonId) return;
            setLoading(true);
            
            try {
                // Fetch lesson details from the 'courses' collection
                const lessonRef = doc(db, "courses", courseId, "lessons", lessonId);
                const lessonSnap = await getDoc(lessonRef);
                if (lessonSnap.exists()) {
                    setLesson(lessonSnap.data());
                }

                // Check if the user has already completed this lesson
                const completedRef = doc(db, "users", user.uid, "completedLessons", lessonId);
                const completedSnap = await getDoc(completedRef);
                if (completedSnap.exists()) {
                    setIsCompleted(true);
                }
            } catch (error) {
                console.error("Error fetching lesson data:", error);
            }

            setLoading(false);
        };
        fetchLessonData();
    }, [courseId, lessonId, user]);

    const handleMarkComplete = async () => {
        if (isCompleted) {
            setMessage("You have already completed this lesson.");
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        const lessonXp = 25; // Award 25 XP per lesson

        try {
            // Mark lesson as complete for the user to prevent re-awarding XP
            const completedRef = doc(db, "users", user.uid, "completedLessons", lessonId);
            await setDoc(completedRef, { courseId, lessonId, completedOn: new Date() });

            // Update the user's total XP in their main user document
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                experiencePoints: increment(lessonXp)
            });

            // --- THIS IS THE FIX ---
            // Tell the AuthContext to refetch the user data from Firestore
            await refetchUser();
            
            setIsCompleted(true);
            setMessage(`Congratulations! You've earned ${lessonXp} XP!`);
            setTimeout(() => setMessage(''), 3000);

        } catch (error) {
            console.error("Error marking lesson complete:", error);
            setMessage("An error occurred. Please try again.");
            setTimeout(() => setMessage(''), 3000);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-400">Loading lesson...</div>;
    }

    if (!lesson) {
        return <div className="p-8 text-center text-gray-400">Lesson not found.</div>;
    }

    return (
        <div>
            <Link to={`/learn/${courseId}`} className="text-sm text-blue-400 hover:underline">&larr; Back to Course</Link>
            <h1 className="text-4xl font-bold text-white mt-2">{lesson.title}</h1>
            <p className="mt-2 text-lg text-gray-400">{lesson.duration}</p>
            
            <div className="mt-8 aspect-video">
                <iframe 
                    className="w-full h-full rounded-lg shadow-lg"
                    src={lesson.videoUrl}
                    title={lesson.title}
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen>
                </iframe>
            </div>

            <div className="mt-8 text-center">
                <button 
                    onClick={handleMarkComplete}
                    disabled={isCompleted}
                    className={`px-8 py-3 font-semibold rounded-lg transition-colors ${
                        isCompleted 
                        ? 'bg-green-600/50 text-white/70 cursor-not-allowed' 
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                >
                    <div className="flex items-center justify-center">
                        {isCompleted && <CheckCircleIcon className="w-5 h-5 mr-2" />}
                        {isCompleted ? 'Lesson Completed' : 'Mark as Complete'}
                    </div>
                </button>
                {message && <p className="mt-4 text-sm text-green-400">{message}</p>}
            </div>
        </div>
    );
};

export default LessonPage;