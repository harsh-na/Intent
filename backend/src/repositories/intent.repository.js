const db = require('../db');

/**
 * Create a new intent.
 */
const create = async ({ creator_id, category, title, description, location, category_details, expires_at }) => {
  const queryText = `
    INSERT INTO intents (creator_id, category, title, description, location, category_details, expires_at)
    VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_TIMESTAMP + INTERVAL '24 hours'))
    RETURNING *
  `;
  const res = await db.query(queryText, [
    creator_id,
    category,
    title,
    description,
    location,
    JSON.stringify(category_details),
    expires_at || null,
  ]);
  return res.rows[0];
};

/**
 * Find intent by ID.
 */
const findById = async (id) => {
  const queryText = `
    SELECT i.*, u.name as creator_name, u.profile_picture as creator_profile_picture
    FROM intents i
    JOIN users u ON i.creator_id = u.id
    WHERE i.id = $1
  `;
  const res = await db.query(queryText, [id]);
  return res.rows[0] || null;
};

/**
 * Get intents created by a specific user.
 */
const findByCreatorId = async (creatorId) => {
  const queryText = `
    SELECT * 
    FROM intents 
    WHERE creator_id = $1
    ORDER BY created_at DESC
  `;
  const res = await db.query(queryText, [creatorId]);
  return res.rows;
};

/**
 * Query intents with optional search, category filtering, and pagination.
 */
const findAll = async ({ category, search, page = 1, limit = 10, blockedUserIds = [] }) => {
  const offset = (page - 1) * limit;
  const whereClauses = [
    "status = 'ACTIVE'",
    "expires_at > NOW()"
  ];
  const params = [];
  let index = 1;

  if (category) {
    whereClauses.push(`category = $${index}`);
    params.push(category);
    index++;
  }

  if (search) {
    whereClauses.push(`(title ILIKE $${index} OR description ILIKE $${index})`);
    params.push(`%${search}%`);
    index++;
  }

  if (blockedUserIds && blockedUserIds.length > 0) {
    const placeholders = blockedUserIds.map((_, i) => `$${index + i}`).join(', ');
    whereClauses.push(`creator_id NOT IN (${placeholders})`);
    params.push(...blockedUserIds);
    index += blockedUserIds.length;
  }

  const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Get total count for pagination metadata
  const countQuery = `
    SELECT COUNT(*)::INT as total 
    FROM intents 
    ${whereString}
  `;
  const countRes = await db.query(countQuery, params);
  const total = countRes.rows[0]?.total || 0;

  // Add limit & offset params
  const selectParams = [...params];
  selectParams.push(limit);
  const limitIndex = index;
  index++;

  selectParams.push(offset);
  const offsetIndex = index;

  const selectQuery = `
    SELECT i.*, u.name as creator_name, u.profile_picture as creator_profile_picture
    FROM intents i
    JOIN users u ON i.creator_id = u.id
    ${whereString}
    ORDER BY i.created_at DESC
    LIMIT $${limitIndex} OFFSET $${offsetIndex}
  `;

  const res = await db.query(selectQuery, selectParams);

  return {
    intents: res.rows,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update an intent.
 */
const update = async (id, updates) => {
  const keys = Object.keys(updates);
  if (keys.length === 0) return findById(id);

  const setClause = [];
  const values = [];
  let index = 1;

  for (const key of keys) {
    if (['id', 'creator_id', 'created_at', 'updated_at'].includes(key)) {
      continue;
    }
    setClause.push(`${key} = $${index}`);
    if (key === 'category_details' || key === 'interested_users') {
      values.push(JSON.stringify(updates[key]));
    } else {
      values.push(updates[key]);
    }
    index++;
  }

  values.push(id);
  const queryText = `
    UPDATE intents 
    SET ${setClause.join(', ')} 
    WHERE id = $${index}
    RETURNING *
  `;

  const res = await db.query(queryText, values);
  return res.rows[0];
};

/**
 * Delete an intent.
 */
const remove = async (id) => {
  const queryText = `
    DELETE FROM intents 
    WHERE id = $1
    RETURNING id
  `;
  const res = await db.query(queryText, [id]);
  return res.rowCount > 0;
};

module.exports = {
  create,
  findById,
  findByCreatorId,
  findAll,
  update,
  remove,
};
