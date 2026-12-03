function classifyDifference(difference) {
  if (difference >= 0) return 'roja';
  if (difference >= -0.5) return 'naranja';
  if (difference >= -1) return 'amarilla';
  return null;
}

module.exports = { classifyDifference };
