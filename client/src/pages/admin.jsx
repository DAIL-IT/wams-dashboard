import { useState } from 'react';
import { Shield } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '@/components/admin/admin-sidebar';

export default function AdminPage() {
    return (
        <div className="container max-w-7xl mx-auto p-6 space-y-6">
            {/* Banner */}
            <div className="flex items-center gap-3 mb-6">
                <Shield className="h-8 w-8 text-blue-600" />
                <div>
                    <h1 className="text-3xl font-bold">Admin Panel</h1>
                    <p className="text-neutral-800">Manage users and system settings</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Sidebar Navigation */}
                <div className="lg:col-span-1">
                    <AdminSidebar />
                </div>

                {/* Main Content */}
                <div className="lg:col-span-2">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
