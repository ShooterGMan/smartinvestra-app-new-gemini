import React, { useState, useEffect } from 'react';
import { db, collection, getDocs } from '../../config/firebase';
import { Link } from 'react-router-dom';
import { GraduationCapIcon, DiamondIcon } from '../../icons/Icons'; // Import DiamondIcon

const LearningPage = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            setLoading(true);
            const coursesRef = collection(db, "courses");
            const querySnapshot = await getDocs(coursesRef);
            setCourses(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        };
        fetchCourses();
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white">Learning Hub</h1>
            <p className="mt-2 text-gray-400">Expand your knowledge with our expert-led courses.</p>
            <div className="mt-8">
                {loading ? <p>Loading courses...</p> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {courses.map(course => (
                            <Link to={`/learn/${course.id}`} key={course.id} className="card p-6 block hover:bg-gray-800/50 transition-colors relative">
                                {course.isPremium && (
                                    <div className="absolute top-4 right-4 flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full">
                                        <DiamondIcon className="w-3 h-3" />
                                        <span>PREMIUM</span>
                                    </div>
                                )}
                                <GraduationCapIcon className="w-10 h-10 text-blue-500 mb-4" />
                                <h2 className="text-xl font-bold text-white">{course.title}</h2>
                                <p className="text-gray-400 mt-2">{course.description}</p>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LearningPage;