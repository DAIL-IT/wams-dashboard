import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import { Provider } from 'react-redux';

import { store } from './api/store';
import './index.css';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from './contexts/auth-context';
import { ProtectedRoute } from './components/auth/protected-route';
import MainLayout from './layouts/main-layout';
import Overview from './pages/overview';
import Inventory from './pages/inventory';
import AdminPage from './pages/admin';
import LoginPage from './pages/login';
import UserManagement from './components/admin/user-management';
import UrlManager from './components/admin/url-manager';
import UploadSettings from './components/admin/upload-settings';
import WarehouseBuilder from './layout-builder';
import Analytics from './pages/analytics';
import ResetInventory from './components/admin/reset-inventory';
import DroneManagement from './components/admin/drone-management';
import SettingsRedirect from './components/admin/settings-redirect';

const router = createHashRouter([
    {
        path: '/',
        element: <LoginPage />,
    },
    {
        path: 'layout-builder',
        element: <WarehouseBuilder />,
    },
    {
        element: <MainLayout />,
        children: [
            {
                path: 'dashboard',
                element: <Overview />,
            },
            {
                path: 'inventory',
                element: <Inventory />,
            },
            {
                path: 'analytics',
                element: <Analytics />,
            },
            {
                path: 'settings',
                element:   <ProtectedRoute requiredRole="admin"><AdminPage />         </ProtectedRoute>,
                children: [
                    {
                        index: true,
                        element: <SettingsRedirect />,
                    },
                    {
                        path: 'users',
                        element:<UserManagement />                  
                    },
                    {
                        path: 'upload-settings',
                        element: <UploadSettings />,
                    },
                    {
                        path: 'reset-inventory',
                        element: <ResetInventory />,
                    },
                    {
                        path: 'drones',
                        element: <DroneManagement />
                    },
                ],
            },
        ],
    },
]);

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <Provider store={store}>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{
                        classNames: {
                            toast: `
                                group toast w-full 
                                grid grid-cols-[auto_1fr] items-start gap-x-4 p-4 rounded-lg shadow-sm 
                                border bg-white text-gray-800
                                [&_:is([data-buttons],[data-action])]:col-start-2
                                [&_:is([data-buttons],[data-action])]:mt-2 
                                [&_:is([data-buttons],[data-action])]:flex 
                                [&_:is([data-buttons],[data-action])]:gap-2
                            `,

                            description: 'group-[.toast]:text-gray-600',

                            actionButton: `
                                group-[.toast]:bg-blue-100 
                                group-[.toast]:text-blue-700 
                                hover:group-[.toast]:bg-blue-200 
                                grow justify-center rounded-md px-3 py-1 transition-colors
                            `,

                            cancelButton: `
                                group-[.toast]:bg-gray-100 
                                group-[.toast]:text-gray-600 
                                hover:group-[.toast]:bg-gray-200 
                                grow justify-center rounded-md px-3 py-1 transition-colors
                            `,

                            // Default neutral toast
                            default: `
                                group-[.toaster]:bg-white 
                                group-[.toaster]:text-gray-800 
                                group-[.toaster]:border-gray-200
                            `,

                            // Variants with soft borders + mild background
                            info: `
                                group-[.toaster]:border-sky-300 
                                group-[.toaster]:bg-sky-50 
                                group-[.toaster]:text-sky-700
                            `,
                            success: `
                                group-[.toaster]:border-green-300 
                                group-[.toaster]:bg-green-100 
                                group-[.toaster]:text-green-700
                            `,
                            warning: `
                                group-[.toaster]:border-yellow-300 
                                group-[.toaster]:bg-yellow-50 
                                group-[.toaster]:text-yellow-700
                            `,
                            error: `
                                group-[.toaster]:border-red-300 
                                group-[.toaster]:bg-red-50 
                                group-[.toaster]:text-red-700
                            `,
                        },
                    }}
                />
                <RouterProvider router={router} fallbackElement={<div>Loading...</div>} />
            </AuthProvider>
        </Provider>
    </StrictMode>
);
