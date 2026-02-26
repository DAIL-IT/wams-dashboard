import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const staggeredBaseQuery = async (args, api, extraOptions) => {
    try {
        const result = await fetchBaseQuery({
            baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000',
            prepareHeaders: () => {
                const token = window.localStorage.getItem('access_token');
                const myHeaders = new Headers();

                if (token) {
                    myHeaders.append('Authorization', `Bearer ` + token);
                    myHeaders.append('Content-Type', 'application/json');
                }

                return myHeaders;
            },
        })(args, api, extraOptions);

        return result;
    } catch (error) {
        console.error('An error occurred:', error);
        throw error;
    }
};

export const webAppApi = createApi({
    reducerPath: 'webAppApi',
    baseQuery: staggeredBaseQuery,
    keepUnusedDataFor: 240,
    tagTypes: ['cameras', 'auth', 'layouts', 'uploads', 'users'],
    endpoints: (builder) => ({
        // AUTH ENDPOINTS
        login: builder.mutation({
            query: (credentials) => ({
                url: '/api/auth/email',
                method: 'POST',
                body: credentials,
            }),
        }),

        register: builder.mutation({
            query: (userData) => ({
                url: '/api/user/register',
                method: 'POST',
                body: userData,
            }),
            invalidatesTags: ['users'],
        }),

        getCurrentUser: builder.query({
            query: () => '/api/user/me',
            providesTags: ['auth'],
        }),

        // CAMERA ENDPOINTS
        getCameras: builder.query({
            query: () => '/api/camera',
            providesTags: ['cameras'],
        }),

        addCamera: builder.mutation({
            query: (body) => ({
                url: `/api/camera`,
                method: 'POST',
                body: body,
            }),
            invalidatesTags: ['cameras'],
        }),

        deleteCamera: builder.mutation({
            query: (cameraId) => ({
                url: `/api/camera/${cameraId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['cameras'],
        }),

        allowCamera: builder.mutation({
            query: (cameraId) => ({
                url: `/api/camera/${cameraId}/allow`,
                method: 'PATCH',
            }),
            invalidatesTags: ['cameras'],
        }),

        blockCamera: builder.mutation({
            query: (cameraId) => ({
                url: `/api/camera/${cameraId}/block`,
                method: 'PATCH',
            }),
            invalidatesTags: ['cameras'],
        }),

        // LAYOUT ENDPOINTS
        getZones: builder.query({
            query: () => `/api/layout/`,
            providesTags: ['zones'],
        }),

        getLayout: builder.query({
            query: ({ zoneId }) => `/api/layout/${zoneId}`,
            providesTags: ['layouts'],
        }),

        saveLayout: builder.mutation({
            query: (layoutData) => ({
                url: `/api/layout`,
                method: 'POST',
                body: layoutData,
            }),
            invalidatesTags: ['layouts', 'zones'],
        }),

        // SESSION ENDPOINTS
        getSessions: builder.query({
            query: ({ page, limit, startDate, endDate }) => {
                const params = new URLSearchParams();

                // always include pagination
                params.append('page', page);
                params.append('limit', limit);

                // only include filters if present
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);

                return `/api/session?${params.toString()}`;
            },
            providesTags: (result, error, { page, startDate, endDate }) => (result ? [{ type: 'sessions', page, startDate, endDate }] : []),
        }),

        // FLIGHT ENDPOINTS
        getFlights: builder.query({
            query: ({ page, limit, startDate, endDate, sessionId }) => {
                const params = new URLSearchParams();

                // always include pagination
                params.append('page', page);
                params.append('limit', limit);

                // only include filters if present
                if (startDate) params.append('startDate', startDate);
                if (endDate) params.append('endDate', endDate);
                if (sessionId) params.append('sessionId', sessionId);

                return `/api/flight?${params.toString()}`;
            },
            providesTags: (result, error, { page, startDate, endDate, sessionId }) => (result ? [{ type: 'flights', page, startDate, endDate, sessionId }] : []),
        }),

        // INVENTORY ENDPOINTS
        getZoneInventory: builder.query({
            query: ({ zoneId }) => `/api/inventory/${zoneId}/tree`,
            providesTags: ['tree'],
        }),

        resetInventory: builder.mutation({
            query: () => ({
                url: `/api/inventory/reset-inventory`,
                method: 'DELETE',
            }),
            invalidatesTags: ['scans'],
        }),

        // UPLOAD/SCAN ENDPOINTS

        getScans: builder.query({
            query: ({ page, limit, flightId, sessionId }) => {
                const params = new URLSearchParams();

                // always include pagination
                params.append('page', page);
                params.append('limit', limit);

                // only include filters if present
                if (flightId) params.append('flightId', flightId);
                if (sessionId) params.append('sessionId', sessionId);

                return `/api/scan?${params.toString()}`;
            },
            providesTags: (result, error, { page, flightId, sessionId }) => (result ? [{ type: 'scans', page, flightId, sessionId }] : []),
        }),

        uploadScan: builder.mutation({
            query: ({ cameraId, formData }) => ({
                url: `/api/upload/${cameraId}`,
                method: 'POST',
                body: formData,

                prepareHeaders: (headers) => {
                    headers.delete('Content-Type');
                    return headers;
                },
            }),
            invalidatesTags: ['scans'],
        }),

        getAnalytics: builder.query({
            query: () => '/api/scan/analytics',
            providesTags: ['analytics'],
        }),

        exportScansCsv: builder.mutation({
            query: () => ({
                url: '/api/scan/export/csv',
                method: 'POST',
                headers: {
                    Accept: 'text/csv',
                },
                responseHandler: (response) => response.blob(),
            }),
            transformResponse: (response) => response,
        }),

        exportScansJson: builder.mutation({
            query: () => ({
                url: '/api/scan/export/json',
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                responseHandler: (response) => response.blob(),
            }),
            transformResponse: (response) => response,
        }),

        getScansByLocation: builder.query({
            query: ({ location }) => `/api/scan/by-location?location=${location}`,
            providesTags: [],
            keepUnusedDataFor: 0,
        }),

        // USER MANAGEMENT
        getUsers: builder.query({
            query: () => '/api/user',
            providesTags: ['users'],
        }),

        createUser: builder.mutation({
            query: (userData) => ({
                url: '/api/user',
                method: 'POST',
                body: userData,
            }),
            invalidatesTags: ['users'],
        }),

        updateUser: builder.mutation({
            query: ({ userId, userData }) => ({
                url: `/api/user/${userId}`,
                method: 'PUT',
                body: userData,
            }),
            invalidatesTags: ['users'],
        }),

        deleteUser: builder.mutation({
            query: ({ userId }) => ({
                url: `/api/user/${userId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['users'],
        }),

        // DRONE ENDPOINTS
        getDrones: builder.query({
            query: () => '/api/drone',
            providesTags: ['drones'],
        }),

        registerDrone: builder.mutation({
            query: (droneData) => ({
                url: '/api/drone',
                method: 'POST',
                body: droneData,
            }),
            invalidatesTags: ['drones'],
        }),
    }),
});

export default webAppApi;

// Export hooks for easy use
export const {
    // Auth hooks
    useLoginMutation,
    useRegisterMutation,
    useGetCurrentUserQuery,

    // Camera hooks
    useGetCamerasQuery,
    useAddCameraMutation,
    useDeleteCameraMutation,
    useAllowCameraMutation,
    useBlockCameraMutation,

    // Layout hooks
    useGetZonesQuery,
    useGetLayoutQuery,
    useSaveLayoutMutation,

    // Session hooks
    useGetSessionsQuery,

    // Flights hooks
    useGetFlightsQuery,

    // Inventory hooks
    useGetZoneInventoryQuery,
    useResetInventoryMutation,

    // Upload/Scan hooks
    useGetScansQuery,
    useUploadScanMutation,
    useGetAnalyticsQuery,
    useExportScansCsvMutation,
    useExportScansJsonMutation,
    useLazyGetScansByLocationQuery,

    // User management hooks
    useGetUsersQuery,
    useCreateUserMutation,
    useUpdateUserMutation,
    useDeleteUserMutation,

    // Drone hooks
    useGetDronesQuery,
    useRegisterDroneMutation,
} = webAppApi;
