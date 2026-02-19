const db = require('../db');

exports.getConversations = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT
         c.*,
         l.title           AS listing_title,
         u1.full_name      AS participant_one_name,
         u2.full_name      AS participant_two_name,
         -- Subquery: grab the most recent message content for preview
         (SELECT content
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC LIMIT 1) AS last_message,
         (SELECT created_at
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC LIMIT 1) AS last_message_at
       FROM conversations c
       LEFT JOIN listings l ON c.listing_id = l.id
       JOIN users u1 ON c.participant_one = u1.id
       JOIN users u2 ON c.participant_two = u2.id
       WHERE c.participant_one = $1 OR c.participant_two = $1
       ORDER BY last_message_at DESC NULLS LAST`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.startConversation = async (req, res, next) => {
  try {
    const { listing_id, recipient_id } = req.body;

    // If a conversation already exists between these two users about this listing,
    // return the existing one instead of creating a duplicate
    const existing = await db.query(
      `SELECT id FROM conversations
       WHERE listing_id = $1
         AND ((participant_one = $2 AND participant_two = $3)
           OR (participant_one = $3 AND participant_two = $2))`,
      [listing_id, req.user.id, recipient_id]
    );

    if (existing.rows.length > 0) {
      return res.json(existing.rows[0]);
    }

    const result = await db.query(
      `INSERT INTO conversations (listing_id, participant_one, participant_two)
       VALUES ($1, $2, $3) RETURNING *`,
      [listing_id, req.user.id, recipient_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    // First, verify this user is actually a participant in this conversation.
    // You should never be able to read someone else's messages.
    const conv = await db.query(
      'SELECT * FROM conversations WHERE id = $1',
      [req.params.id]
    );

    if (conv.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    const { participant_one, participant_two } = conv.rows[0];

    if (req.user.id !== participant_one && req.user.id !== participant_two) {
      return res.status(403).json({ error: 'You are not a participant in this conversation.' });
    }

    // Mark any unread messages (sent by the OTHER person) as read now that we're viewing
    await db.query(
      `UPDATE messages SET read_at = NOW()
       WHERE conversation_id = $1 AND sender_id != $2 AND read_at IS NULL`,
      [req.params.id, req.user.id]
    );

    const messages = await db.query(
      `SELECT m.*, u.full_name AS sender_name, u.avatar_url AS sender_avatar
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at ASC`,
      [req.params.id]
    );

    res.json(messages.rows);
  } catch (err) {
    next(err);
  }
};

exports.sendMessage = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Message content cannot be empty.' });
    }

    // Verify participation before allowing a message to be sent
    const conv = await db.query(
      'SELECT * FROM conversations WHERE id = $1',
      [req.params.id]
    );

    if (conv.rows.length === 0) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }

    const { participant_one, participant_two } = conv.rows[0];

    if (req.user.id !== participant_one && req.user.id !== participant_two) {
      return res.status(403).json({ error: 'You are not a participant in this conversation.' });
    }

    const result = await db.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3) RETURNING *`,
      [req.params.id, req.user.id, content.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
};
