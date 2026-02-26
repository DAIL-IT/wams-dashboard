import { Zap } from 'lucide-react';
import React from 'react';

const SystemLogs = ({}) => {
    return (
        <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm min-h-[500px] gap-5 shadow border border-neutral-200">
            <div>
                <span className="flex items-center gap-2 text-gray-900 font-semibold">
                    <Zap className="text-[#CF0F47]" />
                    Realtime System Logs
                </span>
            </div>
            <div className="flex justify-between items-end">Logs</div>
        </div>
    );
};

export default SystemLogs;
