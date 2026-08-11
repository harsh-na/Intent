/**
 * Generate a consistent pseudonymous alias based on the user's UUID.
 * @param {string} userId - UUID
 * @returns {string} Pseudonym (e.g., "Anonymous Swift Fox")
 */
const generateAlias = (userId) => {
  const adjectives = ['Swift', 'Bright', 'Silent', 'Wise', 'Kind', 'Bold', 'Calm', 'Clever', 'Warm', 'Active'];
  const nouns = ['Panda', 'Eagle', 'Koala', 'Fox', 'Owl', 'Wolf', 'Deer', 'Falcon', 'Rabbit', 'Otter'];

  let hash = 0;
  if (userId) {
    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
  }

  const adjIdx = Math.abs(hash) % adjectives.length;
  const nounIdx = Math.abs(hash >> 3) % nouns.length;

  return `Anonymous ${adjectives[adjIdx]} ${nouns[nounIdx]}`;
};

module.exports = {
  generateAlias,
};
