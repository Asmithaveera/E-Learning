import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function StudentDashboard() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [msg, setMsg] = useState('');
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, eRes] = await Promise.all([
        axios.get(`${API}/api/courses`),
        axios.get(`${API}/api/enrollments/my`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCourses(cRes.data);
      setEnrollments(eRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const isEnrolled = (courseId) => enrollments.some(e => e.course?._id === courseId || e.course === courseId);

  const enroll = async (courseId) => {
    try {
      await axios.post(`${API}/api/enrollments`, { courseId }, { headers: { Authorization: `Bearer ${token}` } });
      setMsg('Enrolled successfully!');
      setTimeout(() => setMsg(''), 3000);
      fetchData();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Enrollment failed.');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const enrolledCourseIds = enrollments.map(e => e.course?._id || e.course);
  const enrolledCourses = courses.filter(c => enrolledCourseIds.includes(c._id));
  const filteredCourses = courses.filter(c => c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.category?.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="loading"><div className="spinner"></div>Loading courses...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1>Course Library</h1>
        <p>Explore and enroll in courses</p>
      </div>

      {msg && <div className="alert info">{msg}</div>}

      <div className="tabs">
        <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All Courses</button>
        <button className={`tab ${activeTab === 'enrolled' ? 'active' : ''}`} onClick={() => setActiveTab('enrolled')}>My Courses ({enrolledCourses.length})</button>
      </div>

      <div style={{ marginBottom: 20 }}>
        <input
          className="input"
          placeholder="🔍 Search by title or category..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ maxWidth: 400 }}
        />
      </div>

      {activeTab === 'all' && (
        filteredCourses.length === 0 ? (
          <div className="empty-state"><p>No courses found.</p></div>
        ) : (
          <div className="grid-3">
            {filteredCourses.map(course => (
              <div className="card" key={course._id}>
                {course.imageUrl && <img src={course.imageUrl} alt={course.title} onError={e => { e.target.style.display = 'none'; }} />}
                <h4 style={{ marginBottom: 4 }}>{course.title}</h4>
                {course.instructor && <p className="text-xs text-muted" style={{ marginBottom: 2 }}>👤 {course.instructor}</p>}
                {course.category && <p className="text-xs text-muted" style={{ marginBottom: 6 }}>🏷️ {course.category} {course.duration && `• ⏱️ ${course.duration}`}</p>}
                <p className="text-sm text-muted" style={{ marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{course.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <span className={`badge ${course.price === 0 ? 'free' : 'paid'}`}>{course.price === 0 ? 'Free' : `$${course.price}`}</span>
                  <span className="text-xs text-muted">📚 {course.lessons?.length || 0} lessons</span>
                </div>
                {isEnrolled(course._id) ? (
                  <button className="btn success full sm" onClick={() => navigate(`/courses/${course._id}`)}>▶ Continue Learning</button>
                ) : (
                  <button className="btn full sm" onClick={() => enroll(course._id)}>Enroll Now</button>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'enrolled' && (
        enrolledCourses.length === 0 ? (
          <div className="empty-state"><p>You haven't enrolled in any courses yet. Browse the course library!</p></div>
        ) : (
          <div className="grid-3">
            {enrolledCourses.map(course => (
              <div className="card" key={course._id}>
                {course.imageUrl && <img src={course.imageUrl} alt={course.title} onError={e => { e.target.style.display = 'none'; }} />}
                <h4 style={{ marginBottom: 4 }}>{course.title}</h4>
                {course.instructor && <p className="text-xs text-muted" style={{ marginBottom: 6 }}>👤 {course.instructor}</p>}
                <p className="text-sm text-muted" style={{ marginBottom: 12 }}>{course.description}</p>
                <button className="btn success full sm" onClick={() => navigate(`/courses/${course._id}`)}>▶ Continue Learning</button>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
