import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GitCompareArrows } from 'lucide-react';
import UrlManager from './url-manager';

const UploadSettings = ({}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <GitCompareArrows className="h-5 w-5" />
                    Manage Upload Links
                </CardTitle>
                <CardDescription>Uploads only allowed through these url's only.</CardDescription>
            </CardHeader>
            <CardContent>
                <UrlManager />
            </CardContent>
        </Card>
    );
};

export default UploadSettings;
