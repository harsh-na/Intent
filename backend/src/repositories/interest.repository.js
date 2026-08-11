const db = require('../db');

/**
 * Create an interest request.
 */
const create = async ({ intent_id, sender_id, receiver_id }) => {
  const queryText = `
    INSERT INTO interest_requests (intent_id, sender_id, receiver_id)
    VALUES ($1, $2, $3)
    ON CONFLICT (intent_id, sender_id) DO UPDATE 
    SET status = 'PENDING'
    RETURNING *
  `;
  const res = await db.query(queryText, [intent_id, sender_id, receiver_id]);
  return res.rows[0];
};

/**
 * Check if a accepted match exists between two users for an intent.
 */
const checkMatchExists = async (intentId, senderId, receiverId) => {
  const queryText = `
    SELECT EXISTS (
      SELECT 1 FROM interest_requests 
      WHERE intent_id = $1 
        AND ((sender_id = $2 AND receiver_id = $3) OR (sender_id = $3 AND receiver_id = $2))
        AND status = 'ACCEPTED'
    )
  `;
  const res = await db.query(queryText, [intentId, senderId, receiverId]);
  return res.rows[0].exists;
};

/**
 * Get interest requests received by a user.
 */
const findReceivedRequests = async (receiverId) => {
  const queryText = `
    SELECT 
      ir.*, 
      i.title as intent_title, i.category as intent_category, i.location as intent_location,
      u.id as user_id, u.name, u.profile_picture, u.age, u.gender, u.locality, u.bio, u.interests
    FROM interest_requests ir
    JOIN intents i ON ir.intent_id = i.id
    JOIN users u ON ir.sender_id = u.id
    WHERE ir.receiver_id = $1
    ORDER BY ir.created_at DESC
  `;
  const res = await db.query(queryText, [receiverId]);
  return res.rows;
};

/**
 * Get interest requests sent by a user.
 */
const findSentRequests = async (senderId) => {
  const queryText = `
    SELECT 
      ir.*, 
      i.title as intent_title, i.category as intent_category, i.location as intent_location,
      u.id as user_id, u.name, u.profile_picture, u.age, u.gender, u.locality, u.bio, u.interests
    FROM interest_requests ir
    JOIN intents i ON ir.intent_id = i.id
    JOIN users u ON ir.receiver_id = u.id
    WHERE ir.sender_id = $1
    ORDER BY ir.created_at DESC
  `;
  const res = await db.query(queryText, [senderId]);
  return res.rows;
};

/**
 * Find request by ID.
 */
const findById = async (id) => {
  const queryText = `
    SELECT ir.*, i.creator_id as intent_creator_id, i.title as intent_title
    FROM interest_requests ir
    JOIN intents i ON ir.intent_id = i.id
    WHERE ir.id = $1
  `;
  const res = await db.query(queryText, [id]);
  return res.rows[0] || null;
};

/**
 * Update request status (Accept/Reject).
 */
const updateStatus = async (id, status) => {
  const queryText = `
    UPDATE interest_requests 
    SET status = $1 
    WHERE id = $2
    RETURNING *
  `;
  const res = await db.query(queryText, [status, id]);
  return res.rows[0];
};

module.exports = {
  create,
  checkMatchExists,
  findReceivedRequests,
  findSentRequests,
  findById,
  updateStatus,
};
