import AnalyticsDashboard from '@/components/overview/analytics-dashboard';
import FlgihtsTable from '@/components/overview/flight-table';
import ScanLogs from '@/components/overview/scan-logs';
import ScansTable from '@/components/overview/scan-table';
import SessionsTable from '@/components/overview/session-table';
import Stats from '@/components/overview/stats';
import Streams from '@/components/overview/streams';
import SystemLogs from '@/components/overview/system-logs';
import { Shapes } from 'lucide-react';
import React from 'react';

const Overview = ({}) => {
    return (
        <div className="container mx-auto p-6 space-y-6 max-w-7xl ">
            <div className="flex items-center gap-3 mb-6">
                <Shapes className="h-8 w-8 text-[#92633c]" />
                <div>
                    <h1 className="text-3xl font-bold">Overview</h1>
                    <p className="text-neutral-800">A quick snapshot of key dataset insights</p>
                </div>
            </div>
            <div className="flex flex-col gap-5 mt-10">
                <div className="stats grid grid-cols-1 gap-5">
                    <AnalyticsDashboard />
                </div>
                {/* <SessionsTable /> */}
                {/* <FlgihtsTable /> */}
                <ScansTable />
            </div>
        </div>
    );
};

export default Overview;
