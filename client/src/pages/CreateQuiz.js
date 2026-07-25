import React, { useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

const CreateQuiz = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [questions, setQuestions] = useState([
        { content: '', type: 'single_choice', timeLimit: 30, image_url: '', options: [{ text: '', isCorrect: false }] }
    ]);
    const navigate = useNavigate();

    const addQuestion = () => setQuestions([...questions, { content: '', type: 'single_choice', timeLimit: 30, image_url: '', options: [{ text: '', isCorrect: false }] }]);
    
    const addOption = (qIdx) => {
        const newQ = [...questions];
        newQ[qIdx].options.push({ text: '', isCorrect: false });
        setQuestions(newQ);
    };

    const handleSave = async () => {
        try {
            await API.post('/quiz/create', { title, description, questions });
            navigate('/dashboard');
        } catch (e) { alert("Ошибка сохранения"); }
    };

    return (
        <div className="container">
            <h1>Новый квиз</h1>
            <input placeholder="Название квиза" onChange={e => setTitle(e.target.value)} />
            <textarea placeholder="Описание" onChange={e => setDescription(e.target.value)} />
            
            {questions.map((q, qIdx) => (
                <div key={qIdx} className="card">
                    <h3>Вопрос {qIdx + 1}</h3>
                    <input placeholder="Текст вопроса" value={q.content} onChange={e => {
                        const n = [...questions]; n[qIdx].content = e.target.value; setQuestions(n);
                    }} />
                    <input placeholder="Ссылка на изображение (опционально)" value={q.image_url} onChange={e => {
                        const n = [...questions]; n[qIdx].image_url = e.target.value; setQuestions(n);
                    }} />
                    <div style={{display:'flex', gap:'10px'}}>
                        <input type="number" placeholder="Секунд" value={q.timeLimit} onChange={e => {
                            const n = [...questions]; n[qIdx].timeLimit = e.target.value; setQuestions(n);
                        }} />
                        <select value={q.type} onChange={e => {
                            const n = [...questions]; n[qIdx].type = e.target.value; setQuestions(n);
                        }}>
                            <option value="single_choice">Один ответ</option>
                            <option value="multiple_choice">Несколько</option>
                        </select>
                    </div>
                    <h4>Варианты:</h4>
                    {q.options.map((o, oIdx) => (
                        <div key={oIdx} style={{display:'flex', gap:'10px', marginBottom:'5px'}}>
                            <input type="checkbox" checked={o.isCorrect} onChange={() => {
                                const n = [...questions]; n[qIdx].options[oIdx].isCorrect = !n[qIdx].options[oIdx].isCorrect; setQuestions(n);
                            }} style={{width:'30px'}} />
                            <input placeholder="Текст ответа" value={o.text} onChange={e => {
                                const n = [...questions]; n[qIdx].options[oIdx].text = e.target.value; setQuestions(n);
                            }} />
                        </div>
                    ))}
                    <button className="btn-secondary" onClick={() => addOption(qIdx)}>+ Добавить ответ</button>
                </div>
            ))}
            <button className="btn-secondary" onClick={addQuestion} style={{marginBottom:'10px'}}>+ Добавить вопрос</button>
            <button className="btn-primary" onClick={handleSave}>Опубликовать квиз</button>
        </div>
    );
};

export default CreateQuiz;