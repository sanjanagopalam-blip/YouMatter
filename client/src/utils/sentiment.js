/**
 * Rule-based sentiment for mood check-in.
 * happy = +2, calm = +1, stressed = -1, sad = -2, angry = -2, else = 0 (neutral)
 */
const POSITIVE_WORDS = {
  happy: 2,
  glad: 2,
  great: 2,
  wonderful: 2,
  amazing: 2,
  excited: 2,
  joyful: 2,
  calm: 1,
  peaceful: 1,
  relaxed: 1,
  okay: 0,
  fine: 0,
  neutral: 0
};

const NEGATIVE_WORDS = {
  stressed: -1,
  anxious: -1,
  worried: -1,
  tired: -1,
  sad: -2,
  depressed: -2,
  unhappy: -2,
  angry: -2,
  mad: -2,
  frustrated: -2,
  upset: -2,
  lonely: -2
};

export function getSentiment(text) {
  if (!text || typeof text !== 'string') return { score: 0, label: 'neutral' };
  const lower = text.trim().toLowerCase();
  const words = lower.split(/\s+/);

  for (const word of words) {
    const w = word.replace(/[^a-z]/g, '');
    if (POSITIVE_WORDS[w] !== undefined) {
      const score = POSITIVE_WORDS[w];
      const label = score >= 2 ? 'happy' : 'calm';
      return { score, label };
    }
    if (NEGATIVE_WORDS[w] !== undefined) {
      const score = NEGATIVE_WORDS[w];
      const label = score === -1 ? 'stressed' : score === -2 ? (['angry', 'mad', 'frustrated'].includes(w) ? 'angry' : 'sad') : 'stressed';
      return { score, label };
    }
  }

  return { score: 0, label: 'neutral' };
}
