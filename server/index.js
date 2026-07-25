const express = require('express');
const cors = require('cors');
const http = require('http'); 
const { Server } = require('socket.io'); 
require('dotenv').config();
const pool = require('./db');

const app = express();
const server = http.createServer(app); 
const io = new Server(server, {
    cors: { origin: "http://localhost:3000", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./routes/auth'));
app.use('/api/quiz', require('./routes/quiz'));

const rooms = {}; 

function startTimer(roomCode) {
    const room = rooms[roomCode];
    if (!room) return;

    const currentQuestion = room.questions[room.currentStep];
    const duration = (currentQuestion.time_limit || 30) * 1000;

    if (room.timer) clearTimeout(room.timer);

    room.timer = setTimeout(() => {
        nextQuestion(roomCode);
    }, duration);
}

function nextQuestion(roomCode) {
    const room = rooms[roomCode];
    if (!room) return;

    room.currentStep++;
    if (room.currentStep < room.questions.length) {
        io.to(roomCode).emit('next_question', {
            question: room.questions[room.currentStep],
            total: room.questions.length,
            currentStep: room.currentStep + 1
        });
        startTimer(roomCode);
    } else {
        finishQuiz(roomCode);
    }
}

async function finishQuiz(roomCode) {
    const room = rooms[roomCode];
    try {
        const sessionRes = await pool.query("SELECT id FROM quiz_sessions WHERE room_code = $1", [roomCode]);
        const sessionId = sessionRes.rows[0].id;
        for (const [username, score] of Object.entries(room.scores)) {
            const userRes = await pool.query("SELECT id FROM users WHERE username = $1", [username]);
            if (userRes.rows.length > 0) {
                await pool.query("INSERT INTO session_participants (session_id, user_id, total_score) VALUES ($1, $2, $3)", [sessionId, userRes.rows[0].id, score]);
            }
        }
        await pool.query("UPDATE quiz_sessions SET status = 'finished' WHERE id = $1", [sessionId]);
    } catch (e) { console.log(e); }
    io.to(roomCode).emit('quiz_finished', room.scores);
    if (room.timer) clearTimeout(room.timer);
}

io.on('connection', (socket) => {
    socket.on('join_room', ({ roomCode, username }) => {
        socket.join(roomCode);
        if (!rooms[roomCode]) {
            rooms[roomCode] = { players: [], scores: {}, questions: [], currentStep: 0, timer: null };
        }
        if (!rooms[roomCode].players.find(p => p.username === username)) {
            rooms[roomCode].players.push({ id: socket.id, username });
            rooms[roomCode].scores[username] = 0;
        }
        io.to(roomCode).emit('update_players', rooms[roomCode].players);
    });

    socket.on('start_quiz', async ({ roomCode }) => {
        try {
            const session = await pool.query("SELECT quiz_id FROM quiz_sessions WHERE room_code = $1", [roomCode]);
            const questions = await pool.query(
                `SELECT q.*, json_agg(json_build_object('id', o.id, 'text', o.option_text)) as options
                FROM questions q JOIN options o ON q.id = o.question_id
                WHERE q.quiz_id = $1 GROUP BY q.id ORDER BY q.order_number ASC`, [session.rows[0].quiz_id]
            );
            rooms[roomCode].questions = questions.rows;
            rooms[roomCode].currentStep = 0;
            io.to(roomCode).emit('quiz_started');
            
            setTimeout(() => {
                io.to(roomCode).emit('next_question', {
                    question: questions.rows[0],
                    total: questions.rows.length,
                    currentStep: 1
                });
                startTimer(roomCode);
            }, 1500);
        } catch (err) { console.log(err) }
    });

    socket.on('submit_answer', async ({ roomCode, username, questionId, options }) => {
        try {
            const correctOptions = await pool.query("SELECT id FROM options WHERE question_id = $1 AND is_correct = true", [questionId]);
            const correctIds = correctOptions.rows.map(o => o.id);
            const isCorrect = options.length === correctIds.length && options.every(id => correctIds.includes(id));
            if (isCorrect && rooms[roomCode]) {
                rooms[roomCode].scores[username] = (rooms[roomCode].scores[username] || 0) + 10;
            }
        } catch (err) { console.log(err) }
    });
});

server.listen(5000, () => console.log(`Server running on port 5000`));