import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API = '/api';

export default function SupportCircle() {
  const user = JSON.parse(localStorage.getItem('youmatter_user') || '{}');
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [notifyModal, setNotifyModal] = useState(null);

  useEffect(() => {
    if (!user.id) return;
    fetch(`${API}/contacts?userId=${encodeURIComponent(user.id)}`)
      .then(r => r.json())
      .then(data => setContacts(data.contacts || []))
      .catch(() => setContacts([]));
  }, [user.id]);

  function validatePhone(val) {
    const digits = val.replace(/\D/g, '');
    if (digits.length !== 10) return false;
    const first = digits[0];
    return first === '6' || first === '7' || first === '8' || first === '9';
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const trimmedRel = relationship.trim();
    const trimmedPhone = phone.trim();
    if (!trimmedName || !trimmedRel || !trimmedPhone) {
      setError('Please fill all fields.');
      return;
    }
    if (!validatePhone(trimmedPhone)) {
      setError('Phone must be 10 digits and start with 6, 7, 8, or 9.');
      return;
    }
    if (contacts.length >= 3) {
      setError('Maximum 3 contacts allowed.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: trimmedName,
          relationship: trimmedRel,
          phone: trimmedPhone
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add');
      setContacts(prev => [...prev, data.contact]);
      setName('');
      setRelationship('');
      setPhone('');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(id) {
    try {
      await fetch(`${API}/contacts/${id}`, { method: 'DELETE' });
      setContacts(prev => prev.filter(c => c.id !== id));
    } catch (_) {}
  }

  async function handleNotify() {
    try {
      const res = await fetch(`${API}/notify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
      });
      const data = await res.json();
      setNotifyModal({ message: 'Support circle notified successfully.', contacts: data.contacts || [] });
    } catch (_) {
      setNotifyModal({ message: 'Something went wrong.', contacts: [] });
    }
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>YouMatter</h1>
        <nav style={styles.nav}>
          <Link to="/dashboard" style={styles.navLink}>Dashboard</Link>
          <Link to="/support" style={styles.navLink}>Support Circle</Link>
          <span style={styles.user}>Hi, {user.name || 'User'}</span>
        </nav>
      </header>

      <main style={styles.main}>
        <div className="glass" style={styles.card}>
          <h2 style={styles.cardTitle}>Support Circle</h2>
          <p style={styles.hint}>Add up to 3 contacts (10-digit Indian number, starting with 6, 7, 8, or 9).</p>

          {contacts.length > 0 && (
            <div style={styles.notifySection}>
              <p style={styles.notifyMessage}>Notify the support circle when you need someone to reach out.</p>
              <button type="button" className="btn" style={styles.notifyBtn} onClick={handleNotify}>
                Notify the support circle
              </button>
            </div>
          )}

          <form onSubmit={handleAdd} style={styles.form}>
            <input
              type="text"
              className="input"
              placeholder="Name"
              value={name}
              onChange={e => setName(e.target.value)}
              style={styles.input}
            />
            <input
              type="text"
              className="input"
              placeholder="Relationship"
              value={relationship}
              onChange={e => setRelationship(e.target.value)}
              style={styles.input}
            />
            <input
              type="tel"
              className="input"
              placeholder="Phone (10 digits)"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              style={styles.input}
            />
            {error && <p style={styles.error}>{error}</p>}
            <button type="submit" className="btn" style={styles.btn} disabled={loading || contacts.length >= 3}>
              {loading ? 'Adding...' : 'Add contact'}
            </button>
          </form>

          <ul style={styles.list}>
            {contacts.map(c => (
              <li key={c.id} style={styles.listItem}>
                <span><strong>{c.name}</strong> – {c.relationship} – {c.phone}</span>
                <button type="button" className="btn" style={styles.removeBtn} onClick={() => handleRemove(c.id)}>Remove</button>
              </li>
            ))}
          </ul>
          {contacts.length === 0 && <p style={styles.empty}>No contacts yet.</p>}
        </div>
      </main>

      {notifyModal && (
        <div style={styles.overlay} onClick={() => setNotifyModal(null)}>
          <div className="glass" style={styles.modal} onClick={e => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>{notifyModal.message}</h3>
            {notifyModal.contacts.length > 0 && (
              <ul style={styles.modalList}>
                {notifyModal.contacts.map(c => (
                  <li key={c.id}>{c.name} – {c.phone}</li>
                ))}
              </ul>
            )}
            <button type="button" className="btn" style={styles.modalBtn} onClick={() => setNotifyModal(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', paddingBottom: 40 },
  header: {
    padding: '20px 24px',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16
  },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#333' },
  nav: { display: 'flex', alignItems: 'center', gap: 20 },
  navLink: { fontWeight: 600, opacity: 0.9 },
  user: { fontSize: '0.95rem', opacity: 0.8 },
  main: { maxWidth: 560, margin: '0 auto', padding: 24 },
  card: { padding: 24 },
  cardTitle: { marginBottom: 8, color: '#333' },
  hint: { fontSize: '0.9rem', color: 'rgba(0,0,0,0.6)', marginBottom: 20 },
  notifySection: { marginBottom: 24, padding: 16, background: 'rgba(255,255,255,0.2)', borderRadius: 12 },
  notifyMessage: { marginBottom: 12, color: '#333', fontSize: '0.95rem' },
  notifyBtn: { background: 'rgba(255,255,255,0.6)', color: '#333' },
  form: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 },
  input: { margin: 0 },
  error: { color: '#c0392b', fontSize: '0.9rem' },
  btn: { background: 'rgba(255,255,255,0.6)', color: '#333' },
  list: { listStyle: 'none' },
  listItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid rgba(255,255,255,0.3)'
  },
  removeBtn: { background: 'rgba(200,60,60,0.3)', color: '#333', padding: '6px 12px', fontSize: '0.9rem' },
  empty: { color: 'rgba(0,0,0,0.5)', padding: 12 },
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
  modalBtn: { background: 'rgba(255,255,255,0.6)', color: '#333' }
};
