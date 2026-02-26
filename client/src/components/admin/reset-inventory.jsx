import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TriangleAlert } from 'lucide-react';
import webAppApi from '@/api/web-app';
import { toast } from 'sonner';

const ResetInventory = ({}) => {
    const [resetMutation] = webAppApi.useResetInventoryMutation();

    const handleReset = () => {
        resetMutation()
            .unwrap()
            .then((payload) => toast.success('Reset Successfull'))
            .catch((error) => toast.error('Failed to Reset'));
    };
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <TriangleAlert className="h-5 w-5" />
                    Reset Inventory
                </CardTitle>
                <CardDescription>This removes all scans and data from database.</CardDescription>
            </CardHeader>
            <CardContent>
                <Button variant="destructive" className="bg-red-600" onClick={handleReset}>
                    Reset Inventory
                </Button>
            </CardContent>
        </Card>
    );
};

export default ResetInventory;
