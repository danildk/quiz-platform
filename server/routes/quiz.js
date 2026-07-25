const router = require('express').Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

router.post('/create', authenticateToken, async (req, res) => {
    const client = await pool.connect();
    try {
        const { title, description, questions } = req.body;
        await client.query('BEGIN');
        const quizRes = await client.query(
            "INSERT INTO quizzes (organizer_id, title, description) VALUES ($1, $2, $3) RETURNING id",
            [req.user.id, title, description]
        );
        const quizId = quizRes.rows[0].id;
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const qRes = await client.query(
                "INSERT INTO questions (quiz_id, type, content, image_url, order_number, time_limit) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
                [quizId, q.type, q.content, q.image_url, i + 1, q.timeLimit || 30]
            );
            for (let opt of q.options) {
                await client.query("INSERT INTO options (question_id, option_text, is_correct) VALUES ($1, $2, $3)", [qRes.rows[0].id, opt.text, opt.isCorrect]);
            }
        }
        await client.query('COMMIT');
        res.json({ message: "OK", quizId });
    } catch (err) { await client.query('ROLLBACK'); res.status(500).json(err.message); }
    finally { client.release(); }
});

router.get('/my-quizzes', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM quizzes WHERE organizer_id = $1 ORDER BY created_at DESC", [req.user.id]);
        res.json(result.rows);
    } catch (err) { res.status(500).json(err.message); }
});

router.post('/start/:quizId', authenticateToken, async (req, res) => {
    try {
        const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        await pool.query("INSERT INTO quiz_sessions (quiz_id, room_code, status) VALUES ($1, $2, 'waiting')", [req.params.quizId, roomCode]);
        res.json({ roomCode });
    } catch (err) { res.status(500).json(err.message); }
});

router.get('/history', authenticateToken, async (req, res) => {
    try {
        const history = await pool.query(
            `SELECT q.title, sp.total_score, qs.created_at 
             FROM session_participants sp
             JOIN quiz_sessions qs ON sp.session_id = qs.id
             JOIN quizzes q ON qs.quiz_id = q.id
             WHERE sp.user_id = $1 ORDER BY qs.created_at DESC`, [req.user.id]
        );
        res.json(history.rows);
    } catch (err) { res.status(500).json(err.message); }
});

module.exports = router;