import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(0);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comment: '' });
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cRes, qRes] = await Promise.all([
          axios.get(`${API}/api/courses/${id}`),
          axios.get(`${API}/api/quiz/course/${id}`).catch(() => ({ data: null })),
        ]);
        setCourse(cRes.data);
        setQuiz(qRes.data);
      } catch (err) {
        console.error('Failed to load course', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const submitQuiz = () => {
    if (!quiz) return;
    let correct = 0;
    quiz.questions.forEach((q, i) => {
      if (parseInt(answers[i]) === q.correctIndex) correct++;
    });
    setQuizResult({ correct, total: quiz.questions.length, score: Math.round((correct / quiz.questions.length) * 100) });
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/api/feedback`, { courseId: id, ...feedbackForm }, { headers: { Authorization: `Bearer ${token}` } });
      setFeedbackMsg('Thank you for your feedback!');
    } catch (err) {
      setFeedbackMsg(err.response?.data?.message || 'Failed to submit feedback.');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div>Loading course...</div>;
  if (!course) return <div className="container"><div className="alert error">Course not found.</div></div>;

  const lessons = course.lessons || [];

  return (
    <div className="container">
      <button className="back-btn" onClick={() => navigate('/student')}>← Back to Courses</button>

      <div className="page-header">
        <h1>{course.title}</h1>
        {course.instructor && <p className="text-muted">👤 {course.instructor} {course.category && `• 🏷️ ${course.category}`} {course.duration && `• ⏱️ ${course.duration}`}</p>}
      </div>

      {lessons.length === 0 ? (
        <div className="empty-state"><p>No lessons available for this course yet.</p></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24, alignItems: 'start' }}>
          {/* Sidebar */}
          <div className="card" style={{ position: 'sticky', top: 80 }}>
            <h4 className="section-title">📚 Lessons</h4>
            {lessons.map((lesson, idx) => (
              <button
                key={lesson._id}
                onClick={() => setActiveLesson(idx)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', marginBottom: 4, borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontFamily: 'var(--font)', background: activeLesson === idx ? 'var(--accent)' : 'transparent', color: activeLesson === idx ? '#fff' : 'var(--text)', transition: 'all 0.2s' }}
              >
                <span className="text-xs" style={{ opacity: 0.7 }}>Lesson {idx + 1}</span><br />
                {lesson.title}
              </button>
            ))}
          </div>

          {/* Content */}
          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 16 }}>{lessons[activeLesson]?.title}</h3>
              <p style={{ lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{lessons[activeLesson]?.content}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
                <button className="btn secondary sm" disabled={activeLesson === 0} onClick={() => setActiveLesson(activeLesson - 1)}>← Previous</button>
                <button className="btn sm" disabled={activeLesson === lessons.length - 1} onClick={() => setActiveLesson(activeLesson + 1)}>Next →</button>
              </div>
            </div>

            {/* Quiz */}
            {quiz && (
              <div className="card" style={{ marginBottom: 20 }}>
                <h3 className="section-title">📝 Quiz: {quiz.title}</h3>
                {quizResult ? (
                  <div className="alert success">
                    You scored {quizResult.correct}/{quizResult.total} ({quizResult.score}%)!
                    {quizResult.score >= 70 ? ' 🎉 Passed!' : ' 📖 Keep studying!'}
                  </div>
                ) : (
                  <>
                    {quiz.questions.map((q, qi) => (
                      <div key={qi} style={{ marginBottom: 16 }}>
                        <p style={{ fontWeight: 500, marginBottom: 8 }}>{qi + 1}. {q.question}</p>
                        {q.options.map((opt, oi) => (
                          <label key={oi} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, cursor: 'pointer' }}>
                            <input type="radio" name={`q-${qi}`} value={oi} onChange={() => setAnswers({ ...answers, [qi]: oi })} />
                            <span className="text-sm">{opt}</span>
                          </label>
                        ))}
                      </div>
                    ))}
                    <button className="btn sm" onClick={submitQuiz}>Submit Quiz</button>
                  </>
                )}
              </div>
            )}

            {/* Feedback */}
            <div className="card">
              <h3 className="section-title">⭐ Leave a Review</h3>
              {feedbackMsg ? (
                <div className="alert success">{feedbackMsg}</div>
              ) : (
                <form onSubmit={submitFeedback}>
                  <div className="form-group">
                    <label>Rating (1-5)</label>
                    <select className="input" style={{ maxWidth: 120 }} value={feedbackForm.rating} onChange={e => setFeedbackForm({ ...feedbackForm, rating: parseInt(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{'⭐'.repeat(r)} ({r})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Comment</label>
                    <textarea className="input" rows={3} placeholder="Share your experience..." value={feedbackForm.comment} onChange={e => setFeedbackForm({ ...feedbackForm, comment: e.target.value })} />
                  </div>
                  <button className="btn sm" type="submit">Submit Review</button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
