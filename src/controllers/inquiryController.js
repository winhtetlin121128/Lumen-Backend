const pool = require('../config/db');

async function createInquiry(req, res) {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: "Name, email, and message are required."});
    }

    try {
        const result = await pool.query(
            `INSERT INTO inquiries (name, email, message)
             VALUES ($1, $2, $3)
             RETURNING id, name, email, message
            `,
            [name, email, message]
        );

        res.status(201).json({ inquiry: result.rows[0] });
    } catch (error) {
        console.error("Could not save inquiry:", error);
        res.status(500).json({ error: "Could not save inquiry."});
    }
}

export default createInquiry;