function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  const limitMs = question.time_limit_seconds * 1000;
  const elapsed = Math.min(Math.max(elapsedMs, 0), limitMs);
  return Math.round(question.base_points * (1 - elapsed / (2 * limitMs)));
}

module.exports = { pointsFor };