import React, { useState, useEffect, useCallback } from 'react';
import { db, collection, getDocs, doc, setDoc, deleteDoc } from '../../config/firebase';
import { EditIcon, TrashIcon } from '../../icons/Icons';

const LessonForm = ({ courseId, lesson, onSave, onCancel }) => {
    const [title, setTitle] = useState(lesson?.title || '');
    const [duration, setDuration] = useState(lesson?.duration || '');
    const [videoUrl, setVideoUrl] = useState(lesson?.videoUrl || '');

    useEffect(() => {
        setTitle(lesson?.title || '');
        setDuration(lesson?.duration || '');
        setVideoUrl(lesson?.videoUrl || '');
    }, [lesson]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const lessonId = lesson?.id || `L${Date.now()}`;
        const data = { title, duration, videoUrl, id: lessonId };
        const lessonRef = doc(db, `courses/${courseId}/lessons`, lessonId);
        await setDoc(lessonRef, data);
        onSave();
    };

    return (
        <form onSubmit={handleSubmit} className="bg-gray-700 p-4 rounded-lg mt-4 space-y-3 animate-fade-in">
            <h4 className="text-md font-semibold text-white">{lesson ? 'Edit Lesson' : 'Add New Lesson'}</h4>
            <input type="text" placeholder="Lesson Title" value={title} onChange={e => setTitle(e.target.value)} className="form-input" required />
            <input type="text" placeholder="Duration (e.g., 10 min)" value={duration} onChange={e => setDuration(e.target.value)} className="form-input" required />
            <input type="url" placeholder="YouTube Embed URL" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="form-input" required />
            <div className="flex space-x-2">
                <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-3 rounded text-sm">Save Lesson</button>
                <button type="button" onClick={onCancel} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-1 px-3 rounded text-sm">Cancel</button>
            </div>
        </form>
    );
};

const CoursesManager = ({ onDataChange }) => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [isPremium, setIsPremium] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [loadingLessons, setLoadingLessons] = useState(false);
    const [showLessonForm, setShowLessonForm] = useState(false);
    const [editingLesson, setEditingLesson] = useState(null);

    const fetchCourses = useCallback(async () => {
        setLoading(true);
        try {
            const querySnapshot = await getDocs(collection(db, "courses"));
            setCourses(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
            console.error("Error fetching courses:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCourses();
    }, [fetchCourses]);

    const fetchLessons = useCallback(async (courseId) => {
        setLoadingLessons(true);
        const querySnapshot = await getDocs(collection(db, `courses/${courseId}/lessons`));
        const sortedLessons = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        setLessons(sortedLessons);
        setLoadingLessons(false);
    }, []);

    const resetCourseForm = () => {
        setTitle(''); setDescription(''); setIsPremium(false);
        setEditingCourse(null); setIsFormVisible(false);
    };

    const handleStartEditCourse = (course) => {
        setEditingCourse(course);
        setTitle(course.title);
        setDescription(course.description);
        setIsPremium(course.isPremium || false);
        setIsFormVisible(true);
    };

    const handleCourseSubmit = async (e) => {
        e.preventDefault();
        const courseId = editingCourse ? editingCourse.id : doc(collection(db, "courses")).id;
        const data = { title, description, isPremium };
        await setDoc(doc(db, "courses", courseId), data);
        resetCourseForm();
        fetchCourses();
        onDataChange();
    };

    const handleCourseDelete = async (courseId) => {
        if (window.confirm("WARNING: This will delete the course and all its lessons. Are you sure?")) {
            await deleteDoc(doc(db, "courses", courseId));
            fetchCourses();
            onDataChange();
        }
    };
    
    const handleSelectCourse = (course) => {
        setSelectedCourse(course);
        fetchLessons(course.id);
    };
    
    const handleLessonSave = () => {
        setShowLessonForm(false); setEditingLesson(null);
        fetchLessons(selectedCourse.id); onDataChange();
    };

    const handleLessonDelete = async (courseId, lessonId) => {
        if (window.confirm("Are you sure you want to delete this lesson?")) {
            await deleteDoc(doc(db, `courses/${courseId}/lessons`, lessonId));
            fetchLessons(courseId);
            onDataChange();
        }
    };

    if (!selectedCourse) {
        return (
            <div className="card p-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-white">Manage Courses</h2>
                    <button onClick={() => { setEditingCourse(null); setIsFormVisible(!isFormVisible); }} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                        {isFormVisible ? 'Cancel' : '+ Add New Course'}
                    </button>
                </div>
                {isFormVisible && (
                     <form onSubmit={handleCourseSubmit} className="bg-gray-800 p-6 rounded-lg mb-6 space-y-4">
                        <h3 className="text-lg text-white">{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
                        <input type="text" placeholder="Course Title" value={title} onChange={e => setTitle(e.target.value)} className="form-input" required />
                        <textarea placeholder="Course Description" value={description} onChange={e => setDescription(e.target.value)} className="form-input" rows="3" required />
                        <div className="flex items-center space-x-2">
                            <input id="isPremium" type="checkbox" className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-blue-500 focus:ring-blue-500" checked={isPremium} onChange={(e) => setIsPremium(e.target.checked)} />
                            <label htmlFor="isPremium" className="text-gray-300">Premium Course</label>
                        </div>
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded">
                            {editingCourse ? 'Update Course' : 'Save New Course'}
                        </button>
                    </form>
                )}
                {loading ? <p className="text-center text-gray-400 py-4">Loading courses...</p> : (
                    <div className="mt-4 space-y-3">
                        {courses.map(course => (
                            <div key={course.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-white">{course.title} {course.isPremium && <span className="text-xs font-bold bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full ml-2">Premium</span>}</h3>
                                    <p className="text-sm text-gray-400">{course.description}</p>
                                </div>
                                <div className="flex items-center space-x-4 flex-shrink-0">
                                    <button onClick={() => handleStartEditCourse(course)} className="text-gray-400 hover:text-blue-400"><EditIcon className="w-5 h-5" /></button>
                                    <button onClick={() => handleCourseDelete(course.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-5 h-5" /></button>
                                    <button onClick={() => handleSelectCourse(course)} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                                        Manage Lessons
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="card p-6">
            <button onClick={() => setSelectedCourse(null)} className="text-sm text-blue-400 hover:underline mb-4">&larr; Back to All Courses</button>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-white">Lessons for "{selectedCourse.title}"</h2>
                <button onClick={() => { setEditingLesson(null); setShowLessonForm(!showLessonForm); }} className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm">
                    {showLessonForm ? 'Cancel' : '+ Add New Lesson'}
                </button>
            </div>
            {showLessonForm && <LessonForm courseId={selectedCourse.id} lesson={editingLesson} onSave={handleLessonSave} onCancel={() => setShowLessonForm(false)} />}
            {loadingLessons ? <p className="text-center text-gray-400 py-4">Loading lessons...</p> : (
                 <div className="mt-4 space-y-2">
                    {lessons.map(lesson => (
                        <div key={lesson.id} className="bg-gray-800 p-4 rounded-lg flex justify-between items-center">
                            <div>
                                <h3 className="font-bold text-white">{lesson.title}</h3>
                                <p className="text-sm text-gray-400">{lesson.duration} | <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" className="hover:underline text-blue-400">Video Link</a></p>
                            </div>
                            <div className="flex space-x-4">
                                <button onClick={() => { setEditingLesson(lesson); setShowLessonForm(true); }} className="text-gray-400 hover:text-blue-400"><EditIcon className="w-5 h-5" /></button>
                                <button onClick={() => handleLessonDelete(selectedCourse.id, lesson.id)} className="text-gray-400 hover:text-red-400"><TrashIcon className="w-5 h-5" /></button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CoursesManager;