import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API = '/api';

export default function LowMoodAlert({ userId, refreshKey }) {
  const [moods, setMoods] = useState([]);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [notifiedContacts, setNotifiedContacts] = useState([]);

  useEffect(() => {
    if (!userId) return;
    fetch(`${API}/mood/history?userId=${encodeURIComponent(userId)}`)
      .then(r => r.json())
      .then(data => setMoods(data.moods || []))
      .catch(() => setMoods([]));
  }, [userId, refreshKey]);

  const lastThree = moods.slice(0, 3);
  const allNegative = lastThree.length === 3 && lastThree.every(m => (m.score !== undefined && m.score < 0));

  async function handleNotify() {
    try {
      const res = await fetch(`${API}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      const data = await res.json();
      setNotifiedContacts(data.contacts || []);
      setShowNotifyModal(true);
    } catch (_) {
      setNotifiedContacts([]);
      setShowNotifyModal(true);
    }
  }

  if (!allNegative) return null;

  return (
    <div style={styles.wrap}>
      <div className="glass" style={styles.alert}>
        <p style={styles.text}>Your mood has been low recently. Would you like to notify your support circle?</p>
        <div style={styles.actions}>
          <button type="button" className="btn" style={styles.btn} onClick={handleNotify}>
            Notify the support circle
          </button>
          <Link to="/support" style={styles.link}>Manage support circle</Link>
        </div>
      </div>

      {showNotifyModal && (
        <div style={styles.overlay} onClick={() => setShowNotifyModal(false)}>
          <div className="glass" style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Support circle notified successfully.</h3>
            {notifiedContacts.length > 0 && (
              <ul style={styles.modalList}>
                {notifiedContacts.map(c => (
                  <li key={c.id}>{c.name} – {c.phone}</li>
                ))}
              </ul>
            )}
            {notifiedContacts.length === 0 && (
              <p style={styles.hint}>Add contacts in Support Circle to notify them next time.</p>
            )}
            <button type="button" className="btn" style={styles.modalBtn} onClick={() => setShowNotifyModal(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { marginTop: 20 },
  alert: { padding: 20 },
  text: { marginBottom: 16, color: '#333' },
  actions: { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' },
  btn: { background: 'rgba(255,255,255,0.6)', color: '#333' },
  link: { fontWeight: 600, opacity: 0.9 },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  modal: { padding: 24, maxWidth: 360, width: '100%' },
  modalTitle: { marginBottom: 16, color: '#333' },
  modalList: { marginBottom: 16, paddingLeft: 20 },
  hint: { marginBottom: 16, fontSize: '0.9rem', opacity: 0.8 },
  modalBtn: { background: 'rgba(255,255,255,0.6)', color: '#333' }
};
