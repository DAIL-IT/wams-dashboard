import React from 'react';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import webAppApi from '@/api/web-app';

export default function AnalyticsDashboard() {
    const { data, error, isLoading } = webAppApi.useGetAnalyticsQuery();
    console.log(data);

    if (isLoading) {
        return (
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-xl bg-gray-200" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <Card className="bg-red-50 border-red-300">
                    <CardHeader>
                        <CardTitle className="text-red-600">Error loading analytics</CardTitle>
                    </CardHeader>
                    <CardContent className="text-gray-700">Could not connect to analytics API.</CardContent>
                </Card>
            </div>
        );
    }

    const analytics = data?.analytics || {};
    const scansPerDayData = analytics.scansPerDay || [];

    return (
        <div className="p-6 space-y-6 text-gray-900 w-full bg-white rounded-lg shadow-sm border border-gray-300">
            {/* --- Summary Cards --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-white border border-gray-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>Total Scans</CardTitle>
                    </CardHeader>
                    <CardContent className="text-3xl font-bold">{analytics.totalScans || 0}</CardContent>
                </Card>

                <Card className="bg-white border border-gray-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>Unique Barcodes</CardTitle>
                    </CardHeader>
                    <CardContent className="text-3xl font-bold">{analytics.totalUniqueBarcodes || 0}</CardContent>
                </Card>

                <Card className="bg-white border border-gray-200 shadow-sm">
                    <CardHeader>
                        <CardTitle>Flagged Scans</CardTitle>
                    </CardHeader>
                    <CardContent className="text-3xl font-bold text-red-600">{analytics.flaggedScans || 0}</CardContent>
                </Card>
            </div>

            {/* --- Scans Per Day Chart --- */}
            <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                    <CardTitle>📊 Scans Per Day</CardTitle>
                </CardHeader>
                <CardContent>
                    {scansPerDayData.length ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={scansPerDayData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                <XAxis dataKey="_id" stroke="#374151" />
                                <YAxis stroke="#374151" />
                                <Tooltip contentStyle={{ backgroundColor: '#fff', borderColor: '#ddd', color: '#374151' }} />
                                <Legend />
                                <Bar dataKey="count" fill="#CFAB8D" name="Scans" />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <p className="text-gray-500 text-sm">No data found.</p>
                    )}
                </CardContent>
            </Card>

            {/* --- Top Scanned Locations --- */}
            <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader>
                    <CardTitle>📍 Top Scanned Locations</CardTitle>
                </CardHeader>
                <CardContent>
                    {analytics.topLocations?.length ? (
                        <div className="space-y-2">
                            {analytics.topLocations.map((loc) => (
                                <div key={loc._id} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                                    <span className="text-blue-600 font-medium">{loc._id}</span>
                                    <Badge variant="secondary">{loc.count}</Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">No top locations data.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
