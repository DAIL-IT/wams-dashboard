import React, { useState } from 'react';
import LOGO from '@assets/logo.jpeg';
import { Link, NavLink } from 'react-router-dom';
import { Film, Grid2x2, Headset, Settings, Webcam, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { Button } from './ui/button';

export const SIDEBAR_ITEMS = [
    {
        title: 'GENERAL',
        isHeader: true,
        children: [
            { title: 'Cameras', path: '/cameras', Icon: Webcam },
            { title: 'Recordings', path: '/recordings', Icon: Film },
        ],
    },
    {
        title: 'SUPPORT',
        isHeader: true,
        children: [
            { title: 'Settings', path: '/settings', Icon: Settings },
            { title: 'Help Center', path: '/help-center', Icon: Headset },
        ],
    },
];

const Sidebar = () => {
    const [openSection, setOpenSection] = useState(null);

    const toggleSection = (index) => {
        setOpenSection((prev) => (prev === index ? null : index));
    };

    return (
        <div className="min-w-[250px] h-full px-2 rounded-md hidden md:flex flex-col justify-between">
            <div>
                <Link to="/" className="h-14 flex justify-center items-center gap-2 text-lg font-semibold md:text-base rounded-2xl mb-10">
                    <img src={LOGO} className="h-24 w-24 object-contain" alt="logo" />
                </Link>

                <div className="space-y-1">
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            cn('flex justify-between p-2 text-gray-600 rounded-md text-xs items-center gap-2 ', isActive ? 'bg-zinc-50 shadow-sm text-center border' : 'hover:bg-zinc-50/80')
                        }
                        onClick={() => setOpenSection(null)}
                    >
                        <div>DASHBOARD</div>
                        <Grid2x2 size={16} />
                    </NavLink>
                </div>

                {SIDEBAR_ITEMS.map((item, index) => (
                    <Collapsible key={index} open={openSection === index} className="transition-all">
                        <CollapsibleTrigger className="flex justify-between w-full mt-4 mb-2 p-2 rounded-md text-gray-600 font-normal text-xs cursor-pointer " onClick={() => toggleSection(index)}>
                            {item.title}
                            <ChevronDown size={16} className={cn('transition-transform', openSection === index ? 'rotate-180' : 'rotate-0')} />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-1 pl-2">
                            {item.children.map((child, idx) => (
                                <NavLink
                                    key={idx}
                                    to={child.path}
                                    className={({ isActive }) =>
                                        cn('flex p-2 text-gray-600 rounded-md text-sm items-center gap-2 transition-all', isActive ? 'bg-zinc-50 shadow-sm text-center border' : 'hover:bg-zinc-50/80')
                                    }
                                >
                                    {child.Icon && <child.Icon className="text-gray-700" size={16} />}
                                    {child.title}
                                </NavLink>
                            ))}
                        </CollapsibleContent>
                    </Collapsible>
                ))}
            </div>
        </div>
    );
};

export default Sidebar;
