import { useState, useEffect } from 'react';

const API = '/api';

export default function MoodHistory({ userId, refreshKey }) {
  const [moods, setMoods] = useState([]);

  useEffect(() => {
    if (!userId) return;
    fetch(`${API}/mood/history?userId=${encodeURIComponent(userId)}`)
      .then(r => r.json())
      .then(data => setMoods(data.moods || []))
      .catch(() => setMoods([]));
  }, [userId, refreshKey]);

  return (
    <div>
      {moods.length === 0 ? (
        <p style={styles.empty}>No mood entries yet. Use the check-in above.</p>
      ) : (
        <ul style={styles.list}>
          {moods.map(m => (
            <li key={m.id} style={styles.item}>
              <span style={styles.label}>{m.label}</span>
              <span style={styles.text}>{m.text}</span>
              <span style={styles.date}>{new Date(m.createdAt).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  empty: { color: 'rgba(0,0,0,0.5)', padding: '8px 0' },
  list: { listStyle: 'none' },
  item: {
    padding: '10px 0',
    borderBottom: '1px solid rgba(255,255,255,0.3)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'baseline'
  },
  label: {
    fontWeight: 600,
    textTransform: 'capitalize',
    minWidth: 70
  },
  text: { flex: 1 },
  date: { fontSize: '0.85rem', opacity: 0.7 }
};
