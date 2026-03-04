import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUser({ username: payload.username, id: payload.sub });
            } catch (e) {
                localStorage.removeItem('token');
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const response = await axios.post('http://localhost:3000/auth/login', { username, password });
            const { access_token } = response.data;
            localStorage.setItem('token', access_token);

            const payload = JSON.parse(atob(access_token.split('.')[1]));
            setUser({ username: payload.username, id: payload.sub });
            return true;
        } catch (error) {
            console.error('Login error', error);
            throw error;
        }
    };

    const register = async (username, password) => {
        try {
            const response = await axios.post('http://localhost:3000/auth/register', { username, password });
            const { access_token } = response.data;
            localStorage.setItem('token', access_token);

            const payload = JSON.parse(atob(access_token.split('.')[1]));
            setUser({ username: payload.username, id: payload.sub });
            return true;
        } catch (error) {
            console.error('Register error', error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
