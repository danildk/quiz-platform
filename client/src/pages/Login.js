import React, { useState, useContext } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post('/auth/login', formData);
            login(res.data.user, res.data.token);
            navigate('/dashboard'); 
        } catch (err) {
            alert(err.response?.data || "Ошибка входа");
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '50px auto' }}>
            <h2>Вход</h2>
            <form onSubmit={handleSubmit}>
                <input type="email" placeholder="Email" required 
                    onChange={e => setFormData({...formData, email: e.target.value})} />
                <input type="password" placeholder="Пароль" required 
                    onChange={e => setFormData({...formData, password: e.target.value})} />
                <button type="submit">Войти</button>
            </form>
            <p>Нет аккаунта? <Link to="/register">Регистрация</Link></p>
        </div>
    );
};

export default Login;