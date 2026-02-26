import webAppApi from '@/api/web-app';
import WarehouseViewer from '@/components/analytics/warehouse-overview';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Box } from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';

export default function Analytics() {
    const [exportModelMutation] = webAppApi.useExportScansCsvMutation();
    const [exportJsonMutation] = webAppApi.useExportScansJsonMutation();

    const handleExportToCsv = async () => {
        toast.promise(
            (async () => {
                const blob = await exportModelMutation().unwrap();

                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'scans.csv';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            })(),
            {
                loading: 'Exporting CSV...',
                success: 'CSV Export Successful',
                error: 'CSV Export Failed',
            }
        );
    };

    const handleExportJson = async () => {
        toast.promise(
            (async () => {
                const blob = await exportJsonMutation().unwrap();

                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'scans.json';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            })(),
            {
                loading: 'Exporting JSON...',
                success: 'JSON Export Successful',
                error: 'JSON Export Failed',
            }
        );
    };

    return (
        <div className="container mx-auto p-6 space-y-6 max-w-7xl">
            <div className="flex items-center gap-3 mb-6">
                <Box className="h-8 w-8 text-[#819A91]" />
                <div className="flex justify-between items-center w-full">
                    <div>
                        <h1 className="text-3xl font-bold">3D Viewer</h1>
                        <p className="text-neutral-800">A zone-wise stats of warehouse inventory</p>
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button className="bg-[#55635e]">Export</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-fit" align="start">
                            <DropdownMenuGroup>
                                <DropdownMenuItem onClick={handleExportToCsv}>CSV</DropdownMenuItem>
                                <DropdownMenuItem onClick={handleExportJson}>JSON</DropdownMenuItem>
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
            <div className="flex flex-col gap-5 mt-10">
                <WarehouseViewer />
            </div>
        </div>
    );
}
