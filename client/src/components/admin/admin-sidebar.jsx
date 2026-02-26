import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, UserPlus, Shield, GitCompareArrows, LayoutTemplateIcon, RotateCcw, TriangleAlert, Plane } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const navItems = [
    {
        to: 'users',
        label: 'User Management',
        icon: UserPlus,
    },
    {
        to: 'drones',
        label: 'Drone Management',
        icon: Plane,
    },
    {
        to: 'reset-inventory',
        label: 'Reset Inventory',
        icon: TriangleAlert,
    },

];

import { useGetCurrentUserQuery } from '@/api/web-app';

const AdminSidebar = ({}) => {
    const { data: user } = useGetCurrentUserQuery();
    const isAdmin = user?.data?.role === 'admin';

    const filteredNavItems = navItems.filter((item) => {
        if (item.label === 'Reset Inventory') return true;
        return isAdmin;
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Admin Tools
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="flex flex-col gap-2">
                    {filteredNavItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            end
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                cn(
                                    'flex w-full text-left p-3 rounded-lg transition-colors border',
                                    'items-center gap-2',
                                    isActive ? 'bg-blue-50 text-blue-700 border-blue-200' : 'hover:bg-gray-50 border-gray-200'
                                )
                            }
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </NavLink>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};

export default AdminSidebar;
