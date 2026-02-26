import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Plus, Plane } from 'lucide-react';
import { toast } from 'sonner';
import { useGetDronesQuery, useRegisterDroneMutation } from '@/api/web-app';

const DroneManagement = () => {
    const [open, setOpen] = useState(false);
    
    // Use API hooks
    const { data: dronesResponse, isLoading: loading, error } = useGetDronesQuery();
    const [registerDrone, { isLoading: isRegistering }] = useRegisterDroneMutation();

    const drones = dronesResponse?.data || [];

    const [formData, setFormData] = useState({
        name: '',
        model: '',
        serialNumber: '',
        description: '',
        status: 'active',
    });

    // Error handling for fetch
    useEffect(() => {
        if (error) {
            console.error('Error fetching drones:', error);
            toast.error('Failed to load drones');
        }
    }, [error]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (value) => {
        setFormData((prev) => ({ ...prev, status: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const result = await registerDrone(formData).unwrap();

            if (result.success) {
                toast.success('Drone registered successfully');
                setOpen(false);
                setFormData({
                    name: '',
                    model: '',
                    serialNumber: '',
                    description: '',
                    status: 'active',
                });
            }
        } catch (err) {
            console.error('Error registering drone:', err);
            toast.error(err?.data?.message || 'Failed to register drone');
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Plane className="h-5 w-5" />
                            Drone Management
                        </CardTitle>
                        <CardDescription>Manage your fleet of drones</CardDescription>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Register Drone
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Register New Drone</DialogTitle>
                                <DialogDescription>
                                    Enter the details of the new drone below.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Alpha One"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="model">Model</Label>
                                    <Input
                                        id="model"
                                        name="model"
                                        value={formData.model}
                                        onChange={handleInputChange}
                                        placeholder="e.g. DJI Mavic 3"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="serialNumber">Serial Number</Label>
                                    <Input
                                        id="serialNumber"
                                        name="serialNumber"
                                        value={formData.serialNumber}
                                        onChange={handleInputChange}
                                        placeholder="e.g. SN-123456789"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={formData.status} onValueChange={handleSelectChange}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                            <SelectItem value="maintenance">Maintenance</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Optical sensor data collection..."
                                    />
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isRegistering}>
                                        {isRegistering ? 'Registering...' : 'Register Drone'}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Model</TableHead>
                                <TableHead>Serial Number</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        Loading...
                                    </TableCell>
                                </TableRow>
                            ) : drones.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24">
                                        No drones registered.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                drones.map((drone) => (
                                    <TableRow key={drone._id}>
                                        <TableCell className="font-medium">{drone.name}</TableCell>
                                        <TableCell>{drone.model}</TableCell>
                                        <TableCell>{drone.serialNumber}</TableCell>
                                        <TableCell>
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                ${
                                                    drone.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : drone.status === 'maintenance'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}
                                            >
                                                {drone.status}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {/* Add actions here if needed */}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
};

export default DroneManagement;
