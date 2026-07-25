import React, { useState, useContext } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'participant' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/auth/register', formData);
            login(res.data.user, res.data.token);
            navigate('/dashboard');
        } catch (err) {
            alert(err.response?.data || "Ошибка регистрации");
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto' }}>
            <h2>Регистрация</h2>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Имя пользователя" required 
                    onChange={e => setFormData({...formData, username: e.target.value})} />
                <input type="email" placeholder="Email" required 
                    onChange={e => setFormData({...formData, email: e.target.value})} />
                <input type="password" placeholder="Пароль" required 
                    onChange={e => setFormData({...formData, password: e.target.value})} />
                
                <label>Я хочу быть:</label>
                <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                    <option value="participant">Участником</option>
                    <option value="organizer">Организатором</option>
                </select>

                <button type="submit">Зарегистрироваться</button>
            </form>
            <p>Уже есть аккаунт? <Link to="/login">Войти</Link></p>
        </div>
    );
};

export default Register;