/**
 * Tone analyzer: abusive words, always/never, excessive !!!
 * Suggests softer version or "Your message sounds respectful."
 */

const ABUSIVE_WORDS = [
  'stupid', 'idiot', 'dumb', 'hate', 'worthless', 'useless',
  'pathetic', 'loser', 'shut up', 'shutup', 'kill', 'die'
];

export function analyzeTone(text) {
  if (!text || typeof text !== 'string') {
    return { ok: true, message: 'Your message sounds respectful.', suggestion: null };
  }

  const lower = text.trim().toLowerCase();
  const issues = [];

  // Abusive words
  for (const word of ABUSIVE_WORDS) {
    if (lower.includes(word)) {
      issues.push('abusive');
      break;
    }
  }

  // always / never
  if (/\b(always|never)\b/.test(lower)) {
    issues.push('always_never');
  }

  // Excessive !!!
  const exclamations = (text.match(/!+/g) || []).join('');
  if (exclamations.length >= 3) {
    issues.push('excessive_exclamation');
  }

  if (issues.length === 0) {
    return { ok: true, message: 'Your message sounds respectful.', suggestion: null };
  }

  let suggestion = 'I felt stressed when...';
  if (lower.includes('you always') || lower.includes('you never')) {
    suggestion = 'I felt stressed when... (instead of "You always..." or "You never...")';
  } else if (issues.includes('abusive')) {
    suggestion = 'Try rephrasing without harsh words. For example: "I felt stressed when..."';
  } else if (issues.includes('excessive_exclamation')) {
    suggestion = 'Using fewer exclamation marks can sound calmer.';
  }

  return {
    ok: false,
    message: 'Consider a softer way to say this.',
    suggestion
  };
}
