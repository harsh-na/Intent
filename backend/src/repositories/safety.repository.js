const db = require('../db');

/**
 * Report a user.
 */
const reportUser = async ({ reporter_id, reported_user_id, reason }) => {
  const queryText = `
    INSERT INTO reports (reporter_id, reported_user_id, reason)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  const res = await db.query(queryText, [reporter_id, reported_user_id, reason]);
  return res.rows[0];
};

/**
 * Block a user.
 */
const blockUser = async ({ blocker_id, blocked_user_id }) => {
  const queryText = `
    INSERT INTO blocks (blocker_id, blocked_user_id)
    VALUES ($1, $2)
    ON CONFLICT (blocker_id, blocked_user_id) DO NOTHING
    RETURNING *
  `;
  const res = await db.query(queryText, [blocker_id, blocked_user_id]);
  return res.rows[0] || { blocker_id, blocked_user_id };
};

/**
 * Get IDs of users blocked by this user or users who blocked this user.
 */
const getBlockedUserIds = async (userId) => {
  const queryText = `
    SELECT blocked_user_id as user_id FROM blocks WHERE blocker_id = $1
    UNION
    SELECT blocker_id as user_id FROM blocks WHERE blocked_user_id = $1
  `;
  const res = await db.query(queryText, [userId]);
  return res.rows.map((row) => row.user_id);
};

module.exports = {
  reportUser,
  blockUser,
  getBlockedUserIds,
};
