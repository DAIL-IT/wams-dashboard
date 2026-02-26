import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Copy, Image, Loader2, Plane, QrCode, ScanLine, Settings2 } from 'lucide-react';
import { format, startOfMonth } from 'date-fns';
import { useGetScansQuery } from '@/api/web-app';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import { copyToClipboard } from '@/lib/utils';

const ScansTable = () => {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [sessionId, setSessionId] = useState('');
    const [flightId, setFlightId] = useState('');

    const [columnVisibility, setColumnVisibility] = useState({ flightId: false, sessionId: false });

    const {
        data: sessionResponse,
        isLoading,
        isFetching,
        isError,
        error,
    } = useGetScansQuery({
        page,
        limit,
        flightId,
        sessionId,
    });

    const data = sessionResponse?.data ?? [];
    const pagination = sessionResponse?.pagination ?? null;

    // Memoize columns definition
    const columns = useMemo(
        () => [
            {
                id: 'serialNo',
                header: 'S.No',
                cell: ({ row }) => (page - 1) * limit + row.index + 1,
            },
            {
                accessorKey: 'sessionId',
                header: 'Session ID',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2 font-medium">
                        {row.getValue('sessionId')}
                        <Copy
                            size={15}
                            className="cursor-pointer active:scale-95 transition-all"
                            title="Copy"
                            onClick={() => {
                                copyToClipboard(row.getValue('sessionId'));
                                toast.success('Copied to clipboard');
                            }}
                        />
                    </div>
                ),
                hide: true,
            },
            {
                accessorKey: 'flightId',
                header: 'Flight ID',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2 font-medium">
                        {row.getValue('flightId')}
                        <Copy
                            size={15}
                            className="cursor-pointer active:scale-95 transition-all"
                            title="Copy"
                            onClick={() => {
                                copyToClipboard(row.getValue('flightId'));
                                toast.success('Copied to clipboard');
                            }}
                        />
                    </div>
                ),
            },
            {
                accessorKey: 'barcode',
                header: 'Barcode',
                cell: ({ row }) => <div className="flex items-center gap-2 font-medium">{row.getValue('barcode')}</div>,
            },
            {
                accessorKey: 'locationString',
                header: 'Coordinates',
                cell: ({ row }) => <div className="font-medium text-sm text-nowrap">{row.getValue('locationString')}</div>,
            },
            {
                accessorKey: 'createdAt',
                header: 'Scanned on',
                cell: ({ row }) => <div className="text-nowrap text-sm">{format(new Date(row.getValue('createdAt')), 'MMM do, yyyy h:mm a')}</div>,
            },
            {
                accessorKey: 'flagged',
                header: 'Flagged',
                cell: ({ row }) => {
                    const flagged = row.getValue('flagged');
                    return (
                        <div className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-medium capitalize ${flagged ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-800'}`}>
                            {flagged ? 'Yes' : 'No'}
                        </div>
                    );
                },
            },
            {
                accessorKey: 'preview',
                header: 'Actions',
                cell: ({ row }) => {
                    const flagged = row.getValue('flagged');
                    const previewUrl = row.getValue('preview');

                    const handleClick = () => {
                        if (flagged) {
                            toast.warning('⚠️ Image not available for flagged item');
                        } else if (previewUrl) {
                            window.open(`http://localhost:8000/${previewUrl}`, '_blank');
                        } else {
                            toast.error('❌ No preview available');
                        }
                    };

                    return (
                        <Button
                            size="sm"
                            variant={flagged ? 'secondary' : 'outline'}
                            className={`text-nowrap text-xs h-fit px-4 py-1 rounded-lg shadow-sm transition ${
                                flagged ? 'cursor-not-allowed opacity-70' : 'hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                            onClick={handleClick}
                            disabled={flagged}
                        >
                            {flagged ? 'Flagged' : 'View Image'}
                        </Button>
                    );
                },
            },
        ],
        [page, limit]
    );

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        state: {
            columnVisibility,
        },
        onColumnVisibilityChange: setColumnVisibility,
        manualPagination: true, // Data is paginated on the server
    });

    const handleResetFilters = () => {
        setSessionId('');
        setFlightId('');
        setPage(1);
    };

    const totalPages = pagination?.totalPages ?? 1;

    return (
        <div className="w-full bg-white p-6 rounded-lg shadow-sm border border-gray-300">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                <div className="flex items-center gap-2 text-gray-900 text-lg font-bold">
                    <QrCode strokeWidth={2.5} />
                    Scans
                </div>
                <div className="flex flex-col md:flex-row w-full lg:w-fit gap-3">
                    {/* Session Input */}
                    <Input
                        type="text"
                        placeholder="Session ID"
                        size="30"
                        className="w-fit h-8 text-gray-700 placeholder:text-gray-700 text-sm"
                        value={sessionId}
                        onChange={(e) => {
                            setSessionId(e.target.value);
                            setPage(1);
                        }}
                    />
                    {/* Flight Input */}
                    <Input
                        type="text"
                        placeholder="Flight ID"
                        size="30"
                        className="w-fit h-8 text-gray-700 placeholder:text-gray-700 text-sm"
                        value={flightId}
                        onChange={(e) => {
                            setFlightId(e.target.value);
                            setPage(1);
                        }}
                    />

                    {/* Reset Button */}
                    {(flightId || sessionId) && (
                        <Button variant="outline" size="sm" className="bg-white border-gray-300 text-gray-700 hover:bg-orange-50 hover:border-orange-300" onClick={handleResetFilters}>
                            Reset
                        </Button>
                    )}

                    {/* Column Visibility */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="ml-auto bg-white border-gray-300 text-gray-700 hover:bg-orange-50 hover:border-orange-300">
                                <Settings2 className="mr-2 h-4 w-4" />
                                Columns
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[150px] bg-white border-gray-200">
                            <DropdownMenuLabel className="text-orange-600">Toggle columns</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-gray-200" />
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => (
                                    <DropdownMenuCheckboxItem
                                        key={column.id}
                                        className="capitalize text-gray-700 hover:bg-orange-50"
                                        checked={column.getIsVisible()}
                                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                    >
                                        {column.id}
                                    </DropdownMenuCheckboxItem>
                                ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden shadow-sm">
                <Table className="min-w-[500px]">
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead className="text-gray-400 font-semibold border-orange-600" key={header.id}>
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {isLoading || isFetching ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center">
                                    <Loader2 size={30} className="animate-spin my-5 mx-auto text-orange-500" />
                                    <div className="text-gray-600 mt-2">Loading flights...</div>
                                </TableCell>
                            </TableRow>
                        ) : isError ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="text-center py-10">
                                    <div className="font-medium text-red-600">{error?.data?.message || 'Failed to load flights'}</div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} className="hover:bg-gray-50 border-b border-gray-200 transition-colors">
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="text-gray-900">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow className="hover:bg-transparent">
                                <TableCell colSpan={columns.length} className="text-center py-10">
                                    <div className="font-medium text-gray-900">No flights found</div>
                                    <div className="text-gray-500 text-sm">Try adjusting your filters</div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-end space-x-2 py-4 mt-2">
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="default"
                        onClick={() => setPage(page - 1)}
                        disabled={page <= 1}
                        className="h-8 bg-white border-gray-300 hover:bg-orange-50 hover:border-orange-300 text-gray-700 px-4 disabled:opacity-50"
                    >
                        Previous
                    </Button>
                    <div className="h-8 flex justify-center items-center gap-2 text-sm bg-white text-gray-700 px-4 rounded-md border border-gray-300">
                        Page <span className="text-orange-600 font-semibold">{page}</span> of <span>{totalPages}</span>
                    </div>
                    <Button
                        variant="outline"
                        size="default"
                        onClick={() => setPage(page + 1)}
                        disabled={page >= totalPages}
                        className="h-8 bg-white border-gray-300 hover:bg-orange-50 hover:border-orange-300 text-gray-700 px-4 disabled:opacity-50"
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ScansTable;
