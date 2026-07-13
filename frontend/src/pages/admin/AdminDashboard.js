import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const EMPTY_COURSE = { title: '', description: '', imageUrl: '', price: 0, instructor: '', category: '', duration: '' };

export default function AdminDashboard() {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('courses');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizForm, setQuizForm] = useState({ title: '', courseId: '', questions: [{ question: '', options: ['', '', '', ''], correctIndex: 0 }] });
  const [msg, setMsg] = useState('');
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [cRes, fRes, uRes] = await Promise.all([
        axios.get(`${API}/api/courses`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/api/feedback`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/api/auth/users`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCourses(cRes.data);
      setFeedback(fRes.data);
      setUsers(uRes.data);
    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await axios.put(`${API}/api/courses/${editingCourse._id}`, courseForm, { headers: { Authorization: `Bearer ${token}` } });
        setMsg('Course updated successfully!');
      } else {
        await axios.post(`${API}/api/courses`, courseForm, { headers: { Authorization: `Bearer ${token}` } });
        setMsg('Course created successfully!');
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      setCourseForm(EMPTY_COURSE);
      fetchAll();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('');
      setError(err.response?.data?.message || 'Failed to save course.');
    }
  };

  const deleteCourse = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await axios.delete(`${API}/api/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAll();
    } catch { setError('Failed to delete course.'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axios.delete(`${API}/api/auth/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAll();
    } catch { setError('Failed to delete user.'); }
  };

  const deleteFeedback = async (id) => {
    if (!window.confirm('Delete this feedback?')) return;
    try {
      await axios.delete(`${API}/api/feedback/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAll();
    } catch { setError('Failed to delete feedback.'); }
  };

  const saveQuiz = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/api/quiz`, quizForm, { headers: { Authorization: `Bearer ${token}` } });
      setMsg('Quiz created!');
      setShowQuizForm(false);
      setQuizForm({ title: '', courseId: '', questions: [{ question: '', options: ['', '', '', ''], correctIndex: 0 }] });
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create quiz.');
    }
  };

  const updateQuizQuestion = (idx, field, value) => {
    const qs = [...quizForm.questions];
    if (field === 'options') qs[idx].options = value;
    else qs[idx][field] = value;
    setQuizForm({ ...quizForm, questions: qs });
  };

  const addQuizQuestion = () => setQuizForm({ ...quizForm, questions: [...quizForm.questions, { question: '', options: ['', '', '', ''], correctIndex: 0 }] });

  const startEdit = (course) => {
    setEditingCourse(course);
    setCourseForm({ title: course.title, description: course.description || '', imageUrl: course.imageUrl || '', price: course.price, instructor: course.instructor || '', category: course.category || '', duration: course.duration || '' });
    setShowCourseForm(true);
    setActiveTab('courses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <div className="loading"><div className="spinner"></div>Loading dashboard...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Manage your e-learning platform</p>
      </div>

      {msg && <div className="alert success">{msg}</div>}
      {error && <div className="alert error" style={{ cursor: 'pointer' }} onClick={() => setError('')}>{error} ✕</div>}

      <div className="tabs">
        {['courses', 'quiz', 'users', 'feedback'].map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ── COURSES TAB ── */}
      {activeTab === 'courses' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn" onClick={() => { setShowCourseForm(!showCourseForm); setEditingCourse(null); setCourseForm(EMPTY_COURSE); }}>
              {showCourseForm ? '✕ Cancel' : '+ Add New Course'}
            </button>
          </div>

          {showCourseForm && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 className="section-title">{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
              <form onSubmit={saveCourse}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Course Title *</label>
                    <input className="input" placeholder="e.g. React Mastery" value={courseForm.title} onChange={e => setCourseForm({ ...courseForm, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Instructor</label>
                    <input className="input" placeholder="Instructor name" value={courseForm.instructor} onChange={e => setCourseForm({ ...courseForm, instructor: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <input className="input" placeholder="e.g. Web Development" value={courseForm.category} onChange={e => setCourseForm({ ...courseForm, category: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input className="input" placeholder="e.g. 10 hours" value={courseForm.duration} onChange={e => setCourseForm({ ...courseForm, duration: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Price ($) — 0 for free</label>
                    <input className="input" type="number" min="0" step="0.01" value={courseForm.price} onChange={e => setCourseForm({ ...courseForm, price: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div className="form-group">
                    <label>Image URL</label>
                    <input className="input" placeholder="https://..." value={courseForm.imageUrl} onChange={e => setCourseForm({ ...courseForm, imageUrl: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="input" placeholder="Course description..." value={courseForm.description} onChange={e => setCourseForm({ ...courseForm, description: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn" type="submit">{editingCourse ? '💾 Update Course' : '✅ Create Course'}</button>
                  <button className="btn secondary" type="button" onClick={() => { setShowCourseForm(false); setEditingCourse(null); }}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <h3 className="section-title">All Courses ({courses.length})</h3>
          {courses.length === 0 ? (
            <div className="empty-state"><p>No courses yet. Add your first course above.</p></div>
          ) : (
            <div className="grid-3">
              {courses.map(course => (
                <div className="card" key={course._id}>
                  {course.imageUrl && <img src={course.imageUrl} alt={course.title} onError={e => { e.target.style.display = 'none'; }} />}
                  <h4 style={{ marginBottom: 4 }}>{course.title}</h4>
                  {course.instructor && <p className="text-xs text-muted" style={{ marginBottom: 4 }}>👤 {course.instructor}</p>}
                  {course.category && <p className="text-xs text-muted" style={{ marginBottom: 4 }}>🏷️ {course.category}</p>}
                  <p className="text-sm text-muted" style={{ marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{course.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className={`badge ${course.price === 0 ? 'free' : 'paid'}`}>{course.price === 0 ? 'Free' : `$${course.price}`}</span>
                    <span className="text-xs text-muted">📚 {course.lessons?.length || 0} lessons</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn secondary sm" style={{ flex: 1 }} onClick={() => startEdit(course)}>✏️ Edit</button>
                    <button className="btn danger sm" style={{ flex: 1 }} onClick={() => deleteCourse(course._id)}>🗑️ Delete</button>
                  </div>
                  {/* ── KEY CHANGE: navigate to separate Manage Lessons page ── */}
                  <button
                    className="btn outline sm full"
                    style={{ marginTop: 8 }}
                    onClick={() => navigate(`/admin/courses/${course._id}/lessons`)}
                  >
                    📖 Manage Lessons ({course.lessons?.length || 0})
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── QUIZ TAB ── */}
      {activeTab === 'quiz' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn" onClick={() => setShowQuizForm(!showQuizForm)}>
              {showQuizForm ? '✕ Cancel' : '+ Create Quiz'}
            </button>
          </div>
          {showQuizForm && (
            <div className="card" style={{ marginBottom: 24 }}>
              <h3 className="section-title">Create Quiz</h3>
              <form onSubmit={saveQuiz}>
                <div className="form-group">
                  <label>Quiz Title</label>
                  <input className="input" placeholder="Quiz title" value={quizForm.title} onChange={e => setQuizForm({ ...quizForm, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Link to Course</label>
                  <select className="input" value={quizForm.courseId} onChange={e => setQuizForm({ ...quizForm, courseId: e.target.value })} required>
                    <option value="">Select course...</option>
                    {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                  </select>
                </div>
                {quizForm.questions.map((q, idx) => (
                  <div key={idx} className="card" style={{ marginBottom: 12, background: 'var(--surface)' }}>
                    <p className="text-xs text-muted" style={{ marginBottom: 8 }}>Question {idx + 1}</p>
                    <div className="form-group">
                      <input className="input" placeholder="Question text" value={q.question} onChange={e => updateQuizQuestion(idx, 'question', e.target.value)} required />
                    </div>
                    {q.options.map((opt, oi) => (
                      <div key={oi} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                        <input type="radio" name={`correct-${idx}`} checked={q.correctIndex === oi} onChange={() => updateQuizQuestion(idx, 'correctIndex', oi)} />
                        <input className="input" placeholder={`Option ${oi + 1}`} value={opt} onChange={e => { const opts = [...q.options]; opts[oi] = e.target.value; updateQuizQuestion(idx, 'options', opts); }} required />
                      </div>
                    ))}
                    <p className="text-xs text-muted">✅ Select the correct answer with the radio button</p>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button type="button" className="btn secondary sm" onClick={addQuizQuestion}>+ Add Question</button>
                  <button type="submit" className="btn sm">Create Quiz</button>
                </div>
              </form>
            </div>
          )}
          <div className="empty-state"><p className="text-muted">Quiz management — create quizzes linked to courses above.</p></div>
        </>
      )}

      {/* ── USERS TAB ── */}
      {activeTab === 'users' && (
        <>
          <h3 className="section-title">All Users ({users.length})</h3>
          <div className="grid-2">
            {users.filter(u => u).map(u => (
              <div className="card" key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 500 }}>{u.name}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </div>
                  </div>
                  <span className={`badge ${u.role}`}>{u.role}</span>
                </div>
                <button className="btn danger sm" onClick={() => deleteUser(u._id)}>Delete</button>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ── FEEDBACK TAB ── */}
      {activeTab === 'feedback' && (
        <>
          <h3 className="section-title">Feedback & Reviews ({feedback.filter(f => f?.user && f?.course).length})</h3>
          {feedback.filter(f => f?.user && f?.course).length === 0 ? (
            <div className="empty-state"><p>No feedback submitted yet.</p></div>
          ) : (
            <div className="grid-2">
              {feedback.filter(f => f?.user && f?.course).map(f => (
                <div className="card" key={f._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div>
                      <p style={{ fontWeight: 500 }}>{f.course?.title}</p>
                      <p className="text-xs text-muted">by {f.user?.name}</p>
                    </div>
                    <span className="stars">{'⭐'.repeat(f.rating)}</span>
                  </div>
                  <p className="text-sm text-muted">{f.comment}</p>
                  <button className="btn danger sm" style={{ marginTop: 12 }} onClick={() => deleteFeedback(f._id)}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
