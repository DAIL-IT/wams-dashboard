import Navbar from '@/components/navbar';
import { Outlet, useLocation } from 'react-router-dom';

export default function MainLayout() {
    const location = useLocation();

    const pathname = location.pathname.split('/')[1];

    return (
        <main className="relative h-screen w-screen bg-[#f6f6f6] overflow-hidden">
            {pathname.includes('settings') && (
                <div className="absolute -left-[300px] -top-[200px] bg-gradient-to-tr from-transparent via-[#2563eb]/10 to-[#eff6ff]/50 rounded-full h-full w-full blur-[300px]"></div>
            )}
            {pathname.includes('analytics') && (
                <div className="absolute -left-[300px] -top-[200px] bg-gradient-to-tr from-transparent via-[#819A91]/40 to-[#819A91]/20 rounded-full h-full w-full blur-[300px]"></div>
            )}
            {pathname.includes('dashboard') && (
                <div className="absolute -left-[300px] -top-[200px] bg-gradient-to-tr from-transparent via-[#CFAB8D]/20 to-[#CFAB8D]/20 rounded-full h-full w-full blur-[300px]"></div>
            )}
            <Navbar />
            <div className="relative h-[calc(100vh-4rem)] overflow-y-auto mx-auto  p-2">
                <Outlet />
            </div>
        </main>
    );
}
