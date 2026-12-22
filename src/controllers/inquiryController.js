import pool from '../config/db.js';
import { publishInquiry } from '../realtime/inquiryEvents.js';

export async function createInquiry(req, res) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  if (name.length > 120 || email.length > 320 || message.length > 5000) {
    return res.status(400).json({ error: 'One or more fields are too long.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO inquiries (name, email, message)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, message, created_at`,
      [name, email, message],
    );
    publishInquiry(result.rows[0]);
    return res.status(201).json({ inquiry: result.rows[0] });
  } catch (error) {
    console.error('Could not save inquiry:', error.message);
    return res.status(500).json({ error: 'Could not save inquiry.' });
  }
}

export async function listInquiries(_req, res) {
  try {
    const result = await pool.query(
      'SELECT id, name, email, message, created_at FROM inquiries ORDER BY created_at DESC',
    );
    return res.json({ inquiries: result.rows });
  } catch (error) {
    console.error('Could not load inquiries:', error.message);
    return res.status(500).json({ error: 'Could not load inquiries.' });
  }
}
