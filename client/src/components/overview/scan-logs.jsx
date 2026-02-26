import { Zap } from 'lucide-react';
import React from 'react';

const ScanLogs = ({}) => {
    return (
        <div className="bg-white flex flex-col justify-between rounded-md p-5 text-sm h-[500px] gap-5 shadow border border-neutral-200">
            <div>
                <span className="flex items-center gap-2 text-gray-900 font-semibold">
                    <Zap className="text-[#54C392]" />
                    Realtime Scan Logs
                </span>
            </div>
            <div className="flex flex-col overflow-y-scroll">
                {Array.from({ length: 100 }).map(() => (
                    <div>scanned product with barcode : 10001</div>
                ))}
            </div>
        </div>
    );
};

export default ScanLogs;
