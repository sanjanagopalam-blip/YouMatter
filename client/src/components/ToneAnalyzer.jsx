import { useState } from 'react';
import { analyzeTone } from '../utils/tone';

export default function ToneAnalyzer() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  function handleAnalyze() {
    const r = analyzeTone(text);
    setResult(r);
  }

  return (
    <div>
      <textarea
        className="input"
        placeholder="Type a message to check its tone (e.g. how you might say something to someone)"
        value={text}
        onChange={e => setText(e.target.value)}
        rows={3}
        style={styles.textarea}
      />
      <button type="button" className="btn" style={styles.btn} onClick={handleAnalyze}>
        Analyze tone
      </button>
      {result && (
        <div style={styles.result}>
          <p style={result.ok ? styles.ok : styles.warn}>{result.message}</p>
          {result.suggestion && <p style={styles.suggestion}>{result.suggestion}</p>}
        </div>
      )}
    </div>
  );
}

const styles = {
  textarea: { resize: 'vertical', minHeight: 80, margin: 0 },
  btn: { background: 'rgba(255,255,255,0.6)', color: '#333', marginTop: 12 },
  result: { marginTop: 16, padding: 16, background: 'rgba(255,255,255,0.2)', borderRadius: 12 },
  ok: { color: '#2d5a27', fontWeight: 600 },
  warn: { color: '#333' },
  suggestion: { marginTop: 8, fontSize: '0.95rem', opacity: 0.9 }
};
