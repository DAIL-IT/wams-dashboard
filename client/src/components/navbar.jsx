import React from 'react';
import { AppWindow, Bell, Search, Settings, User, LogOut } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import LOGO from '@assets/logo.jpeg';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const tabs = [
    { label: 'Overview', to: '/dashboard' },
    // { label: 'Inventory', to: '/inventory' },
    { label: 'Viewer', to: '/analytics' },
    { label: 'Settings', to: '/settings' },
];

const rightIcons = [
    { icon: <Bell size={16} />, title: 'Notifications' },
    // { icon: <Settings size={16} />, title: 'settings' },
];

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <div className="px-2 py-3 bg-white rounded-md bg-clip-padding backdrop-filter backdrop-blur-sm bg-opacity-50 shadow-sm">
            <div className="mx-auto max-w-7xl flex justify-between">
                <div className="left">
                    <div className="bg-white px-4 rounded-lg border border-gray-200 shadow-sm flex justify-center items-center h-full font-bold text-[#db825f] hover:scale-105 cursor-pointer transition-all">
                        <img src={LOGO} className="h-10 object-contain" alt="logo" />
                    </div>
                </div>
                <div className="middle flex justify-center items-center">
                    <div className="inline-flex gap-1 bg-white p-1 rounded-lg text-neutral-500 border border-gray-200 shadow-sm font-medium">
                        {tabs.map((tab) => (
                            <NavLink
                                key={tab.to}
                                to={tab.to}
                                className={({ isActive }) =>
                                    `rounded-md px-4 py-0 h-8 flex items-center text-sm transition-colors ${
                                        isActive ? 'bg-neutral-50 text-neutral-600 border border-neutral-200' : 'hover:bg-gray-100 text-neutral-500'
                                    }`
                                }
                                title={tab.label.toLowerCase()}
                            >
                                {tab.label}
                            </NavLink>
                        ))}
                    </div>
                </div>
                <div className="right flex items-center justify-end gap-2">
                    {rightIcons.map(({ icon, title }) => (
                        <div
                            key={title}
                            className="bg-white aspect-square rounded-lg border border-gray-200 shadow-sm flex justify-center items-center h-full font-bold text-neutral-500 hover:scale-105 hover:text-black cursor-pointer transition-all"
                            title={title}
                        >
                            {icon}
                        </div>
                    ))}

                    {/* User Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                title="Profile"
                                variant="ghost"
                                size="sm"
                                className="bg-white aspect-square rounded-lg border border-gray-200 shadow-sm flex justify-center items-center h-full font-bold text-neutral-500 hover:scale-105 cursor-pointer transition-all"
                            >
                                <User size={16} />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none capitalize">
                                        {user?.name || 'User'} <span className="text-neutral-400 lowercase">({user?.role})</span>
                                    </p>
                                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                                    <p className="text-xs leading-none text-muted-foreground capitalize"></p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                                <LogOut className="mr-2 h-4 w-4" />
                                Log out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
