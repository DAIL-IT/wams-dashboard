import React, { useState } from 'react';
import { useGetCamerasQuery, useAddCameraMutation, useAllowCameraMutation, useBlockCameraMutation, useDeleteCameraMutation } from '@/api/web-app';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Link, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

const UrlManager = () => {
    const { data: cameras, isLoading } = useGetCamerasQuery();
    const [addCamera] = useAddCameraMutation();
    const [allowCamera] = useAllowCameraMutation();
    const [blockCamera] = useBlockCameraMutation();
    const [removeCamera] = useDeleteCameraMutation();

    const [newCameraId, setNewCameraId] = useState('');

    const handleAdd = async () => {
        if (!newCameraId.trim()) return;

        toast.promise(
            addCamera({ uin: newCameraId })
                .unwrap()
                .then((payload) => {
                    setNewCameraId('');
                    return payload;
                })
                .catch((error) => {
                    console.log(error);
                    throw error;
                }),
            {
                loading: 'Generating url...',
                success: (payload) => `Added Successfully`,
                error: (error) => `Failed: ${error}`,
            }
        );
    };

    const handleToggle = (cameraId, checked) => {
        const action = checked ? allowCamera : blockCamera;
        toast.promise(
            action(cameraId)
                .unwrap()
                .catch((error) => {
                    console.error(error);
                    throw error;
                }),
            {
                loading: 'Updating status...',
                success: () => `Camera ${checked ? 'allowed' : 'blocked'} successfully`,
                error: (err) => `Failed: ${err.message || err}`,
            }
        );
    };

    const handleRemove = (cameraId) => {
        toast.promise(
            removeCamera(cameraId)
                .unwrap()
                .catch((error) => {
                    console.error(error);
                    throw error;
                }),
            {
                loading: 'Deleting camera...',
                success: () => 'Deleted successfully',
                error: (err) => `Failed: ${err.message || err}`,
            }
        );
    };

    if (isLoading) return <div className="p-4">Loading...</div>;

    return (
        <div className="p-6 mx-auto">
            {/* Input + Add Button */}
            <div className="flex gap-2 mb-6">
                <Input type="text" placeholder="Enter Camera ID" value={newCameraId} onChange={(e) => setNewCameraId(e.target.value)} />
                <Button onClick={handleAdd}>Add</Button>
            </div>

            {/* Camera List */}
            <div className="grid gap-4">
                {cameras?.data?.map((cam) => (
                    <Card key={cam._id} className="rounded-lg">
                        <CardContent className="flex items-center justify-between px-4 py-2">
                            <div>
                                <h2 className="text-lg font-semibold">{cam.uin}</h2>
                                {cam.uploadUrl && <p className="text-xs text-neutral-600 break-all">{cam.uploadUrl}</p>}
                            </div>

                            <div className="flex items-center gap-4">
                                <Switch checked={cam.status === 'allowed'} onCheckedChange={(checked) => handleToggle(cam._id, checked)} />

                                <Button size="icon" className="bg-gradient-to-tr from-[#ED213A] to-[#93291E] active:scale-95" onClick={() => handleRemove(cam._id)}>
                                    <Trash2 className="w-4 h-4" />
                                </Button>

                                <Button
                                    title="Copy Link"
                                    size="icon"
                                    className="bg-gradient-to-tr from-[#0575E6] to-[#021B79] active:scale-95"
                                    onClick={() =>
                                        navigator.clipboard
                                            .writeText(`${window.location.origin}${cam.uploadUrl}`)
                                            .then(() => {
                                                toast.info(`Copied to clipboard`);
                                            })
                                            .catch((err) => {
                                                console.error('Failed to copy: ', err);
                                            })
                                    }
                                >
                                    <Link className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default UrlManager;
