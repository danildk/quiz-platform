import React from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

const Results = () => {
    const { roomCode } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    
    const scores = location.state?.scores || {};

    const leaderboard = Object.entries(scores)
        .map(([username, score]) => ({ username, score }))
        .sort((a, b) => b.score - a.score);

    return (
        <div style={{ padding: '50px', textAlign: 'center' }}>
            <h1>ФИНАЛ 🏆</h1>
            <p>Комната: {roomCode}</p>
            <div style={{ maxWidth: '400px', margin: '20px auto', background: '#f9f9f9', padding: '20px', borderRadius: '10px' }}>
                {leaderboard.length > 0 ? (
                    leaderboard.map((user, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #ddd' }}>
                            <span>{i + 1}. {user.username}</span>
                            <b>{user.score} баллов</b>
                        </div>
                    ))
                ) : (
                    <p>Результаты не получены. Попробуйте вернуться на главную.</p>
                )}
            </div>
            <button onClick={() => navigate('/dashboard')} style={{padding:'10px 20px'}}>На главную</button>
        </div>
    );
};

export default Results;