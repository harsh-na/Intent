const db = require('../db');

/**
 * Find user by ID.
 * @param {string} id 
 * @returns {Promise<object|null>}
 */
const findById = async (id) => {
  const queryText = `
    SELECT 
      id, name, email, profile_picture, age, gender, 
      dietary_preference, smoking_preference, drinking_preference, 
      locality, bio, interests, onboarding_completed, created_at, updated_at
    FROM users 
    WHERE id = $1
  `;
  const res = await db.query(queryText, [id]);
  return res.rows[0] || null;
};

/**
 * Find user by email (includes password_hash for authentication logic).
 * @param {string} email 
 * @returns {Promise<object|null>}
 */
const findByEmail = async (email) => {
  const queryText = `
    SELECT * 
    FROM users 
    WHERE email = LOWER($1)
  `;
  const res = await db.query(queryText, [email]);
  return res.rows[0] || null;
};

/**
 * Create a new user.
 * @param {object} user 
 * @returns {Promise<object>}
 */
const create = async ({ name, email, password_hash }) => {
  const queryText = `
    INSERT INTO users (name, email, password_hash)
    VALUES ($1, LOWER($2), $3)
    RETURNING id, name, email, onboarding_completed, created_at, updated_at
  `;
  const res = await db.query(queryText, [name, email, password_hash]);
  return res.rows[0];
};

/**
 * Update user profile.
 * @param {string} id 
 * @param {object} updates 
 * @returns {Promise<object>}
 */
const update = async (id, updates) => {
  const keys = Object.keys(updates);
  if (keys.length === 0) return findById(id);

  // Set onboarding_completed to true if required profile fields are present
  // According to specs, locality is required, age validation is needed, etc.
  // We can also compute onboarding status if they filled the mandatory fields.
  // Let's set onboarding_completed to true if locality, age, gender and bio are filled.
  const onboarding_completed = 
    updates.locality !== undefined && 
    updates.age !== undefined && 
    updates.gender !== undefined && 
    updates.bio !== undefined;

  const setClause = [];
  const values = [];
  let index = 1;

  for (const key of keys) {
    // Prevent modification of id, email, password_hash via profile update
    if (['id', 'email', 'password_hash', 'created_at', 'updated_at'].includes(key)) {
      continue;
    }
    setClause.push(`${key} = $${index}`);
    
    let val = updates[key];
    if (key === 'interests') {
      val = JSON.stringify(val);
    } else if (key === 'smoking_preference' || key === 'drinking_preference') {
      if (typeof val === 'string') {
        val = (val === 'Yes' || val === 'Occasionally' || val === 'Socially' || val === 'true');
      }
    }
    
    values.push(val);
    index++;
  }

  // Include onboarding_completed update
  setClause.push(`onboarding_completed = $${index}`);
  values.push(onboarding_completed);
  index++;

  // Add user ID as the final parameter
  values.push(id);
  const queryText = `
    UPDATE users 
    SET ${setClause.join(', ')} 
    WHERE id = $${index}
    RETURNING id, name, email, profile_picture, age, gender, 
              dietary_preference, smoking_preference, drinking_preference, 
              locality, bio, interests, onboarding_completed, created_at, updated_at
  `;

  const res = await db.query(queryText, values);
  return res.rows[0];
};

module.exports = {
  findById,
  findByEmail,
  create,
  update,
};
