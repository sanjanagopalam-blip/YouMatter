import { useState } from 'react';
import { getSentiment } from '../utils/sentiment';

const API = '/api';

const SUPPORTIVE = {
  happy: "It's great that you're feeling good. Keep it up!",
  calm: "Feeling calm is a good place to be. Take care of yourself.",
  stressed: "It's okay to feel stressed. Consider taking a short break or talking to someone.",
  sad: "I'm sorry you're feeling down. You're not alone. Reach out if you need support.",
  angry: "Anger is valid. Try to step back and breathe when you can.",
  neutral: "Thanks for checking in. How you feel matters."
};

export default function MoodCheckIn({ userId, onSaved }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || !userId) return;
    const { score, label } = getSentiment(text);
    setLoading(true);
    try {
      const res = await fetch(`${API}/mood`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text: text.trim(), score, label })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setLastResult({ score, label, message: SUPPORTIVE[label] || SUPPORTIVE.neutral });
      setText('');
      onSaved?.();
    } catch (_) {
      setLastResult({ score, label, message: 'Could not save. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} style={styles.form}>
        <textarea
          className="input"
          placeholder="How are you feeling today?"
          value={text}
          onChange={e => setText(e.target.value)}
          rows={3}
          style={styles.textarea}
        />
        <button type="submit" className="btn" style={styles.btn} disabled={loading}>
          {loading ? 'Saving...' : 'Save mood'}
        </button>
      </form>
      {lastResult && (
        <div style={styles.result}>
          <p style={styles.detected}>Detected mood: <strong>{lastResult.label}</strong></p>
          <p style={styles.message}>{lastResult.message}</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  textarea: { resize: 'vertical', minHeight: 80, margin: 0 },
  btn: { background: 'rgba(255,255,255,0.6)', color: '#333', alignSelf: 'flex-start' },
  result: { marginTop: 16, padding: 16, background: 'rgba(255,255,255,0.2)', borderRadius: 12 },
  detected: { marginBottom: 8, color: '#333' },
  message: { color: 'rgba(0,0,0,0.8)' }
};
