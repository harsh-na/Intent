const db = require('../db');

/**
 * Create a new notification.
 */
const create = async ({ user_id, title, message }) => {
  const queryText = `
    INSERT INTO notifications (user_id, title, message)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  const res = await db.query(queryText, [user_id, title, message]);
  return res.rows[0];
};

/**
 * Find notifications for a specific user.
 */
const findByUserId = async (userId) => {
  const queryText = `
    SELECT * 
    FROM notifications 
    WHERE user_id = $1 
    ORDER BY created_at DESC
  `;
  const res = await db.query(queryText, [userId]);
  return res.rows;
};

/**
 * Mark a notification as read.
 */
const markAsRead = async (id, userId) => {
  const queryText = `
    UPDATE notifications 
    SET is_read = TRUE 
    WHERE id = $1 AND user_id = $2
    RETURNING *
  `;
  const res = await db.query(queryText, [id, userId]);
  return res.rows[0] || null;
};

/**
 * Mark all notifications as read for a user.
 */
const markAllAsRead = async (userId) => {
  const queryText = `
    UPDATE notifications 
    SET is_read = TRUE 
    WHERE user_id = $1 AND is_read = FALSE
    RETURNING *
  `;
  const res = await db.query(queryText, [userId]);
  return res.rows;
};

module.exports = {
  create,
  findByUserId,
  markAsRead,
  markAllAsRead,
};
