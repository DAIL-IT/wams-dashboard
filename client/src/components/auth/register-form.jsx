import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useRegisterMutation } from '@/api/web-app';

export function RegisterForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        role: 'user',
    });
    const [error, setError] = useState('');

    const [registerMutation, { isLoading }] = useRegisterMutation();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        await registerMutation(formData)
            .unwrap()
            .then((payload) => {
                toast.success('User registered successfully!');

                // Reset form
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    role: 'user',
                });
                
                if (onSuccess) {
                    onSuccess();
                }
            })
            .catch((err) => {
                setError(err?.data?.message || 'Registration failed');
                toast.error(err?.data?.message || 'Registration failed');
            });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleRoleChange = (value) => {
        setFormData({
            ...formData,
            role: value,
        });
    };

    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
                    <UserPlus className="h-6 w-6" />
                    Register User
                </CardTitle>
                <CardDescription className="text-center">Create a new user account</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" name="name" type="text" placeholder="Enter full name" value={formData.name} onChange={handleChange} required disabled={isLoading} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" placeholder="Enter email address" value={formData.email} onChange={handleChange} required disabled={isLoading} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" placeholder="Enter password" value={formData.password} onChange={handleChange} required disabled={isLoading} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="role">Role</Label>
                        <Select value={formData.role} onValueChange={handleRoleChange} disabled={isLoading}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {error && (
                        <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-50 p-3 rounded-md">
                            <AlertCircle className="h-4 w-4" />
                            <span>{error}</span>
                        </div>
                    )}

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Creating user...
                            </>
                        ) : (
                            'Create User'
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
