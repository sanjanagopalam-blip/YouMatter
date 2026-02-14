import { useState } from 'react';
import { Link } from 'react-router-dom';
import MoodCheckIn from '../components/MoodCheckIn';
import MoodHistory from '../components/MoodHistory';
import LowMoodAlert from '../components/LowMoodAlert';
import ToneAnalyzer from '../components/ToneAnalyzer';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('youmatter_user') || '{}');
  const [moodRefresh, setMoodRefresh] = useState(0);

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
        <section className="glass" style={styles.section}>
          <h2 style={styles.sectionTitle}>Daily Mood Check-In</h2>
          <MoodCheckIn userId={user.id} onSaved={() => setMoodRefresh(r => r + 1)} />
        </section>

        <section className="glass" style={styles.section}>
          <h2 style={styles.sectionTitle}>Tone Analyzer</h2>
          <ToneAnalyzer />
        </section>

        <section className="glass" style={styles.section}>
          <h2 style={styles.sectionTitle}>Mood History</h2>
          <MoodHistory userId={user.id} refreshKey={moodRefresh} />
          <LowMoodAlert userId={user.id} refreshKey={moodRefresh} />
        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    paddingBottom: 40
  },
  header: {
    padding: '20px 24px',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#333'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: 20
  },
  navLink: {
    fontWeight: 600,
    opacity: 0.9
  },
  user: {
    fontSize: '0.95rem',
    opacity: 0.8
  },
  main: {
    maxWidth: 640,
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 24
  },
  section: {
    padding: 24
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: 16,
    color: '#333'
  }
};
