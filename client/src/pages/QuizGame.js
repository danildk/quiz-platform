import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';

const socket = io('http://localhost:5000');

const QuizGame = () => {
    const { roomCode } = useParams();
    const { user } = useContext(AuthContext);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [timeLeft, setTimeLeft] = useState(0);
    const [info, setInfo] = useState({ current: 0, total: 0 });
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [isAnswered, setIsAnswered] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        socket.emit('join_room', { roomCode, username: user.username });
        socket.on('next_question', (data) => {
            setCurrentQuestion(data.question);
            setInfo({ current: data.currentStep, total: data.total });
            setTimeLeft(data.question.time_limit);
            setSelectedOptions([]);
            setIsAnswered(false);
        });
        socket.on('quiz_finished', (scores) => navigate(`/results/${roomCode}`, { state: { scores } }));
        return () => socket.off();
    }, [roomCode, user, navigate]);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft]);

    const handleSelect = (id) => {
        if (isAnswered) return;
        if (currentQuestion.type === 'single_choice') {
            setSelectedOptions([id]);
        } else {
            setSelectedOptions(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
        }
    };

    const confirmAnswer = () => {
        if (selectedOptions.length === 0) return;
        setIsAnswered(true);
        socket.emit('submit_answer', { roomCode, username: user.username, questionId: currentQuestion.id, options: selectedOptions });
    };

    if (!currentQuestion) return <div className="container">Ожидание вопроса...</div>;

    return (
        <div className="container" style={{textAlign:'center'}}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom:'20px'}}>
                <span className="badge">Вопрос {info.current} / {info.total}</span>
                <span className="badge" style={{background:'#fee2e2', color:'#b91c1c'}}>Осталось: {timeLeft}с</span>
            </div>
            
            {currentQuestion.image_url && (
                <img src={currentQuestion.image_url} alt="Question" style={{width:'100%', borderRadius:'12px', marginBottom:'20px', maxHeight:'300px', objectFit:'contain'}} />
            )}
            
            <h2>{currentQuestion.content}</h2>
            
            <div style={{ display: 'grid', gap: '12px', marginTop: '24px' }}>
                {currentQuestion.options.map(opt => (
                    <button key={opt.id} onClick={() => handleSelect(opt.id)}
                        disabled={isAnswered}
                        style={{ 
                            padding: '16px', 
                            background: selectedOptions.includes(opt.id) ? '#4f46e5' : '#fff', 
                            color: selectedOptions.includes(opt.id) ? '#fff' : '#374151',
                            border: '2px solid #e5e7eb',
                            textAlign: 'left'
                        }}>
                        {opt.text}
                    </button>
                ))}
            </div>
            {!isAnswered && (
                <button className="btn-primary" onClick={confirmAnswer} style={{marginTop:'24px'}}>ПОДТВЕРДИТЬ</button>
            )}
            {isAnswered && <p style={{color:'#6b7280', marginTop:'20px'}}>Ответ принят. Ждем таймер...</p>}
        </div>
    );
};

export default QuizGame;