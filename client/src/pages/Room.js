import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';

const socket = io('http://localhost:5000');

const Room = () => {
    const { roomCode } = useParams();
    const { user } = useContext(AuthContext);
    const [players, setPlayers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        socket.emit('join_room', { roomCode, username: user.username });

        socket.on('update_players', (playerList) => {
            setPlayers(playerList);
        });

        // Слушаем сигнал начала игры БЕЗ алертов
        socket.on('quiz_started', () => {
            console.log("Игра запускается, переходим...");
            navigate(`/quiz-game/${roomCode}`); 
        });

        return () => {
            socket.off('update_players');
            socket.off('quiz_started');
        };
    }, [roomCode, user, navigate]);

    const handleStart = () => {
        socket.emit('start_quiz', { roomCode });
    };

    return (
        <div style={{ padding: '50px', textAlign: 'center' }}>
            <h1>Комната: {roomCode}</h1>
            <div style={{ margin: '20px auto', maxWidth: '300px', border: '1px solid #ccc', padding: '20px', borderRadius: '10px' }}>
                <h3>Игроки в лобби:</h3>
                {players.map((p, i) => (
                    <div key={i} style={{ padding: '5px', borderBottom: '1px solid #eee' }}>{p.username}</div>
                ))}
            </div>

            {user.role === 'organizer' ? (
                <button 
                    onClick={handleStart}
                    style={{ padding: '15px 30px', background: '#28a745', color: 'white', border: 'none', borderRadius: '5px', fontSize: '18px', cursor: 'pointer' }}
                >
                    ЗАПУСТИТЬ КВИЗ ДЛЯ ВСЕХ
                </button>
            ) : (
                <p style={{ color: '#666' }}>Ожидание организатора...</p>
            )}
        </div>
    );
};

export default Room;