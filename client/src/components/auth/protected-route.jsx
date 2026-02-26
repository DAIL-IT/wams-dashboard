import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { toast } from 'sonner';

export function ProtectedRoute({ children, requiredRole = null }) {
    const { isAuthenticated, isLoading, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            navigate('/');
        }
    }, [isAuthenticated, isLoading, navigate]);

    // Check role requirement if specified
    useEffect(() => {
        if (requiredRole && user && user.role !== requiredRole && !isLoading) {
            toast.warning('Not authorised', { id: 'not authorised' });
            navigate('/dashboard');
        }
    }, [requiredRole, user, isLoading, navigate]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (requiredRole && user && user.role !== requiredRole) {
        return null;
    }

    return children;
}
