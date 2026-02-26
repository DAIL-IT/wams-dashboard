import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';

export default function SettingsRedirect() {
    const { user, isLoading } = useAuth();
    
    if (isLoading) {
        return null;
    }

    if (user?.role === 'admin') {
        return <Navigate to="users" replace />;
    }
    return <Navigate to="reset-inventory" replace />;
}
