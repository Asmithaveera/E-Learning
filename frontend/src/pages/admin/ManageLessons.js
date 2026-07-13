import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function ManageLessons() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [editingLesson, setEditingLesson] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/courses/${courseId}`);
      setCourse(res.data);
      setLessons(res.data.lessons || []);
    } catch (err) {
      setError('Failed to load course. It may not exist.');
    } finally {
      setLoading(false);
    }
  };

  const addLesson = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return setError('Title and content are required.');
    setSaving(true);
    try {
      await axios.post(
        `${API}/api/courses/${courseId}/lessons`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setForm({ title: '', content: '' });
      setMsg('Lesson added successfully!');
      setTimeout(() => setMsg(''), 3000);
      fetchCourse();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add lesson.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (lesson) => {
    setEditingLesson(lesson._id);
    setEditForm({ title: lesson.title, content: lesson.content });
  };

  const saveEdit = async (lessonId) => {
    try {
      await axios.put(
        `${API}/api/courses/${courseId}/lessons/${lessonId}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditingLesson(null);
      setMsg('Lesson updated!');
      setTimeout(() => setMsg(''), 3000);
      fetchCourse();
    } catch (err) {
      setError('Failed to update lesson.');
    }
  };

  const deleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await axios.delete(
        `${API}/api/courses/${courseId}/lessons/${lessonId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg('Lesson deleted.');
      setTimeout(() => setMsg(''), 3000);
      fetchCourse();
    } catch (err) {
      setError('Failed to delete lesson.');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div>Loading lessons...</div>;

  return (
    <div className="container">
      <button className="back-btn" onClick={() => navigate('/admin')}>← Back to Dashboard</button>

      <div className="page-header">
        <h1>Manage Lessons</h1>
        <p style={{ color: 'var(--accent-light)', fontWeight: 500 }}>{course?.title}</p>
        {course?.instructor && <p className="text-muted text-sm">👤 {course.instructor} • 📚 {lessons.length} lessons</p>}
      </div>

      {msg && <div className="alert success">{msg}</div>}
      {error && <div className="alert error" style={{ cursor: 'pointer' }} onClick={() => setError('')}>{error} ✕</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24, alignItems: 'start' }}>

        {/* ── Add Lesson Form ── */}
        <div className="card" style={{ position: 'sticky', top: 80 }}>
          <h3 className="section-title">➕ Add New Lesson</h3>
          <form onSubmit={addLesson}>
            <div className="form-group">
              <label>Lesson Title *</label>
              <input
                className="input"
                placeholder="e.g. Introduction to React"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Lesson Content *</label>
              <textarea
                className="input"
                placeholder="Write the lesson content here..."
                rows={6}
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                required
              />
            </div>
            <button className="btn full" type="submit" disabled={saving}>
              {saving ? 'Adding...' : '✅ Add Lesson'}
            </button>
          </form>
        </div>

        {/* ── Lessons List ── */}
        <div>
          <h3 className="section-title">All Lessons ({lessons.length})</h3>
          {lessons.length === 0 ? (
            <div className="empty-state">
              <p>No lessons yet. Add your first lesson using the form.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {lessons.map((lesson, idx) => (
                <div className="card" key={lesson._id}>
                  {editingLesson === lesson._id ? (
                    <>
                      <div className="form-group">
                        <label>Title</label>
                        <input className="input" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <label>Content</label>
                        <textarea className="input" rows={4} value={editForm.content} onChange={e => setEditForm({ ...editForm, content: e.target.value })} />
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn sm" onClick={() => saveEdit(lesson._id)}>💾 Save</button>
                        <button className="btn secondary sm" onClick={() => setEditingLesson(null)}>Cancel</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <span className="text-xs text-muted" style={{ marginRight: 8 }}>Lesson {idx + 1}</span>
                          <span style={{ fontWeight: 600 }}>{lesson.title}</span>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn secondary sm" onClick={() => startEdit(lesson)}>✏️ Edit</button>
                          <button className="btn danger sm" onClick={() => deleteLesson(lesson._id)}>🗑️</button>
                        </div>
                      </div>
                      <p className="text-sm text-muted" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {lesson.content}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
