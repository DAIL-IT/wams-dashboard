import { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useLoginMutation, useGetCurrentUserQuery } from '@/api/web-app';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Redux API hooks
    const [loginMutation] = useLoginMutation();
    const {
        data: currentUserData,
        isLoading: isCheckingAuth,
        error: authError,
    } = useGetCurrentUserQuery(undefined, {
        skip: !localStorage.getItem('access_token'),
    });

    useEffect(() => {
        if (currentUserData?.user) {
            setUser(currentUserData.user);
            setIsAuthenticated(true);
            setIsLoading(false);
        } else if (authError && !isCheckingAuth) {
            // Token is invalid or expired, clear it
            console.log('Auth error, clearing tokens:', authError);
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            setUser(null);
            setIsAuthenticated(false);
            setIsLoading(false);
        } else if (!isCheckingAuth) {
            setIsLoading(false);
        }
    }, [currentUserData, authError, isCheckingAuth]);

    const login = async (loginData) => {
        try {
            setIsLoading(true); // Set loading state
            const result = await loginMutation(loginData).unwrap();

            // Store tokens
            localStorage.setItem('access_token', result.accessToken);
            localStorage.setItem('user', JSON.stringify(result.user));

            // Update state
            setUser(result.user);
            setIsAuthenticated(true);
            setIsLoading(false);

            toast.success('Login successful');
            return result; // Return result for navigation handling
        } catch (error) {
            setIsLoading(false);
            console.error('Login failed:', error);
            const errorMessage = error?.data?.message || error.message || 'Login failed';
            toast.error(errorMessage);
            throw error; // Re-throw for form error handling
        }
    };

    const logout = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        window.location.href = '/';
        toast.success('Logged out successfully');
    };

    const clearAuth = () => {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
    };

    const updateUser = (userData) => {
        setUser(userData);
    };

    const value = {
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        updateUser,
        clearAuth,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
