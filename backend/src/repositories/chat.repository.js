const db = require('../db');

/**
 * Insert a chat message.
 */
const create = async ({ interest_request_id, sender_id, message }) => {
  const queryText = `
    INSERT INTO chat_messages (interest_request_id, sender_id, message)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  const res = await db.query(queryText, [interest_request_id, sender_id, message]);
  return res.rows[0];
};

/**
 * Get message history for a request.
 */
const findByRequestId = async (requestId) => {
  const queryText = `
    SELECT cm.*, u.name as sender_name, u.profile_picture as sender_profile_picture
    FROM chat_messages cm
    JOIN users u ON cm.sender_id = u.id
    WHERE cm.interest_request_id = $1
    ORDER BY cm.created_at ASC
  `;
  const res = await db.query(queryText, [requestId]);
  return res.rows;
};

module.exports = {
  create,
  findByRequestId,
};
