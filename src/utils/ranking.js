function rankScores(rows) {
  let rank = 0;
  let previousScore = null;
  return rows.map((row, index) => {
    if (row.score !== previousScore) {
      rank = index + 1;
      previousScore = row.score;
    }
    return { rank, nickname: row.nickname, score: row.score, completed: row.completed };
  });
}

module.exports = { rankScores };