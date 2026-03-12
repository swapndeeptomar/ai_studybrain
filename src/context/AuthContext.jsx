import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUser = async () => {
        try {
            const response = await api.get(`/users/me/?t=${new Date().getTime()}`);
            setUser(response.data);
            localStorage.setItem('user', JSON.stringify(response.data));
            return response.data;
        } catch (error) {
            console.error('Failed to fetch fresh user data', error);
            return null;
        }
    };

    const updateUser = (data) => {
        setUser((prev) => {
            if (!prev) return prev;
            const updated = { ...prev, ...data };
            localStorage.setItem('user', JSON.stringify(updated));
            return updated;
        });
    };

    useEffect(() => {
        // Check if user is already logged in on mount
        const initAuth = () => {
            const token = localStorage.getItem('access_token');
            const storedUser = localStorage.getItem('user');

            if (token && storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                    setIsAuthenticated(true);
                    // Fetch latest user data in background (stale-while-revalidate)
                    fetchUser();
                } catch (error) {
                    console.error('Failed to restore session or invalid user data', error);
                    logout();
                }
            } else if (token && !storedUser) {
                // Fallback to fetch from backend if user data is missing but token exists
                api.get('/users/me/')
                    .then(response => {
                        setUser(response.data);
                        localStorage.setItem('user', JSON.stringify(response.data));
                        setIsAuthenticated(true);
                    })
                    .catch(error => {
                        console.error('Failed to restore session', error);
                        logout();
                    });
            }
            setIsLoading(false);
        };

        initAuth();
    }, []);

    const login = async (username, password) => {
        try {
            const response = await api.post('/users/login/', { username, password });
            const access = response.data.tokens?.access || response.data.access;
            const refresh = response.data.tokens?.refresh || response.data.refresh;
            const userData = response.data.user;

            if (access) localStorage.setItem('access_token', access);
            if (refresh) localStorage.setItem('refresh_token', refresh);
            if (userData) localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);
            setIsAuthenticated(true);

            // Fetch comprehensive user data asynchronously to get credits etc.
            fetchUser();

            return { success: true };
        } catch (error) {
            console.error('Login error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to login. Please check your credentials.'
            };
        }
    };

    const register = async (username, email, password) => {
        try {
            const response = await api.post('/users/register/', { username, email, password });
            return { success: true, status: response.status, data: response.data };
        } catch (error) {
            console.error('Registration error:', error.response?.data || error.message);
            // Return the full error data object so Register.jsx can extract specific field errors
            return {
                success: false,
                errorData: error.response?.data || {},
                error: error.response?.data?.detail || 'Failed to create account.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        localStorage.removeItem('recent_documents');
        setUser(null);
        setIsAuthenticated(false);
    };

    const socialLogin = async (provider, token) => {
        try {
            const payload = { access_token: token, token: token };
            const endpoint = provider === 'github' ? `/users/auth/github/callback/` : `/users/auth/${provider}/`;
            const response = await api.post(endpoint, payload);

            const access = response.data.tokens?.access || response.data.access;
            const refresh = response.data.tokens?.refresh || response.data.refresh;
            const userData = response.data.user;

            if (access) localStorage.setItem('access_token', access);
            if (refresh) localStorage.setItem('refresh_token', refresh);
            if (userData) localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);
            setIsAuthenticated(true);

            // Fetch comprehensive user data asynchronously to get credits etc.
            fetchUser();

            return { success: true };
        } catch (error) {
            console.error(`${provider} login error:`, error.response?.data || error.message);
            return { success: false, error: `Failed to login with ${provider}.` };
        }
    };

    const githubLogin = async (code) => {
        try {
            const response = await api.post('/users/auth/github/', { code: code });

            const access = response.data.tokens?.access || response.data.access;
            const refresh = response.data.tokens?.refresh || response.data.refresh;
            const userData = response.data.user;

            if (access) localStorage.setItem('access_token', access);
            if (refresh) localStorage.setItem('refresh_token', refresh);
            if (userData) localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);
            setIsAuthenticated(true);

            // Fetch comprehensive user data asynchronously to get credits etc.
            fetchUser();

            return { success: true };
        } catch (error) {
            console.error('GitHub login error:', error.response?.data || error.message);
            return { success: false, error: error.response?.data?.detail || 'Failed to login with GitHub.' };
        }
    };

    const value = {
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        socialLogin,
        githubLogin,
        fetchUser,
        updateUser
    };

    return (
        <AuthContext.Provider value={value}>
            {!isLoading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
