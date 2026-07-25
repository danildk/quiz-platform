import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [quizzes, setQuizzes] = useState([]);
    const [history, setHistory] = useState([]);
    const [joinCode, setJoinCode] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const load = async () => {
            try {
                if (user?.role === 'organizer') {
                    const q = await API.get('/quiz/my-quizzes'); setQuizzes(q.data);
                }
                const h = await API.get('/quiz/history'); setHistory(h.data);
            } catch (e) { if(e.response?.status === 403) logout(); }
        };
        load();
    }, [user, logout]);

    const start = async (id) => {
        const res = await API.post(`/quiz/start/${id}`);
        navigate(`/room/${res.data.roomCode}`);
    };

    return (
        <div className="container">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'32px'}}>
                <h1>{user?.username}</h1>
                <button className="btn-secondary" style={{width:'auto'}} onClick={() => {logout(); navigate('/login');}}>Выйти</button>
            </div>

            <div className="card">
                <h3>Войти в игру</h3>
                <div style={{display:'flex', gap:'12px'}}>
                    <input placeholder="Код комнаты" value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())} style={{margin:0}} />
                    <button className="btn-primary" style={{width:'auto'}} onClick={() => navigate(`/room/${joinCode}`)}>Войти</button>
                </div>
            </div>

            {user?.role === 'organizer' && (
                <div style={{marginTop:'32px'}}>
                    <h3>Мои квизы</h3>
                    <Link to="/create-quiz"><button className="btn-primary" style={{marginBottom:'16px'}}>+ Создать новый</button></Link>
                    {quizzes.map(q => (
                        <div key={q.id} className="card" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                            <span>{q.title}</span>
                            <button className="btn-secondary" style={{width:'auto'}} onClick={() => start(q.id)}>Запустить</button>
                        </div>
                    ))}
                </div>
            )}

            <div style={{marginTop:'32px'}}>
                <h3>История игр</h3>
                {history.length === 0 ? <p>Истории пока нет</p> : (
                    history.map((h, i) => (
                        <div key={i} className="card" style={{display:'flex', justifyContent:'space-between'}}>
                            <span>{h.title}</span>
                            <b>{h.total_score} баллов</b>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Dashboard;