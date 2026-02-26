import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Copy, Loader2, Plane, QrCode, ScanLine, Settings2 } from 'lucide-react';
import { format, startOfMonth } from 'date-fns';
import { useGetFlightsQuery, useGetSessionsQuery } from '@/api/web-app';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import { copyToClipboard } from '@/lib/utils';

const FlightsTable = () => {
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [startDateValue, setStartDateValue] = useState(startOfMonth(new Date()));
    const [endDateValue, setEndDateValue] = useState(new Date());
    const [sessionId, setSessionId] = useState('');

    // Formatted date strings for the API query
    const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

    const [columnVisibility, setColumnVisibility] = useState({ _id: false });

    const {
        data: sessionResponse,
        isLoading,
        isFetching,
        isError,
        error,
    } = useGetFlightsQuery({
        startDate,
        endDate,
        page,
        limit,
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
                accessorKey: '_id',
                header: 'Flight ID',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2 font-medium">
                        {row.getValue('_id')}
                        <Copy
                            size={15}
                            className="cursor-pointer active:scale-95 transition-all"
                            title="Copy"
                            onClick={() => {
                                copyToClipboard(row.getValue('_id'));
                                toast.success('Copied to clipboard');
                            }}
                        />
                    </div>
                ),
            },
            {
                accessorKey: 'coverageZone',
                header: 'Coverage',
                cell: ({ row }) => <div className="font-medium">{row.getValue('coverageZone').value}</div>,
            },
            {
                accessorKey: 'duration',
                header: 'Duration',
                cell: ({ row }) => {
                    const duration = row.getValue('duration') || 0;
                    // Assuming the duration from API is in seconds
                    const durationInMinutes = duration.toFixed(2);
                    return <div className="text-sm">{durationInMinutes} min</div>;
                },
            },
            {
                accessorKey: 'startedAt',
                header: 'Started At',
                cell: ({ row }) => <div className="text-nowrap text-sm">{format(new Date(row.getValue('startedAt')), 'MMM do, yyyy h:mm a')}</div>,
            },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ row }) => (
                    <div
                        className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-medium capitalize ${
                            row.getValue('status') === 'ongoing' ? 'bg-[#eff4f0] text-emerald-800' : 'bg-gray-100 text-gray-800'
                        }`}
                    >
                        {row.getValue('status')}
                    </div>
                ),
            },
            {
                accessorKey: 'totalScans',
                header: 'Scans',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <QrCode size={20} className="text-[#EB3678]" />
                        {row.getValue('totalScans')}
                    </div>
                ),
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

    // Handlers for date changes
    const handleDateChange = () => {
        if (startDateValue && endDateValue) {
            setStartDate(format(startDateValue, 'yyyy-MM-dd'));
            setEndDate(format(endDateValue, 'yyyy-MM-dd'));
            setPage(1); // Reset to first page on date change
        }
    };

    // Effect to trigger API call when date values are confirmed
    useEffect(() => {
        handleDateChange();
    }, [startDateValue, endDateValue]);

    const handleResetFilters = () => {
        setStartDateValue(null);
        setEndDateValue(null);
        setSessionId('');
        setStartDate(undefined); // leave out of query
        setEndDate(undefined); // leave out of query
        setPage(1);
    };

    const totalPages = pagination?.totalPages ?? 1;

    return (
        <div className="w-full bg-white p-6 rounded-lg shadow-sm border border-gray-300">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                <div className="flex items-center gap-2 text-gray-900 text-lg font-bold">
                    <Plane />
                    Flights
                </div>
                <div className="flex flex-col md:flex-row w-full lg:w-fit gap-3">
                    {/* Session Input */}
                    <Input
                        type="text"
                        placeholder="Session ID"
                        size="30"
                        className="w-fit h-8 text-gray-700 placeholder:text-gray-700 text-sm"
                        value={sessionId}
                        onChange={(e) => setSessionId(e.target.value)}
                    />
                    {/* Date Pickers */}
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full h-8 justify-start text-left font-normal bg-white border-gray-300 hover:bg-orange-50 hover:border-orange-300">
                                <CalendarIcon className="mr-2 h-4 w-4 text-gray-700" />
                                {startDateValue ? (
                                    <span className="text-gray-900 text-xs font-medium">{format(startDateValue, 'PPP')}</span>
                                ) : (
                                    <span className="text-gray-700 text-xs font-medium">Start Date</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-white border-gray-200" align="start">
                            <Calendar mode="single" selected={startDateValue} onSelect={setStartDateValue} initialFocus />
                        </PopoverContent>
                    </Popover>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full h-8 justify-start text-left font-normal bg-white border-gray-300 hover:bg-orange-50 hover:border-orange-300">
                                <CalendarIcon className="mr-2 h-4 w-4 text-gray-700" />
                                {endDateValue ? (
                                    <span className="text-gray-900 text-xs font-medium">{format(endDateValue, 'PPP')}</span>
                                ) : (
                                    <span className="text-gray-700 text-xs font-medium">End Date</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 bg-white border-gray-200" align="start">
                            <Calendar mode="single" selected={endDateValue} onSelect={setEndDateValue} initialFocus />
                        </PopoverContent>
                    </Popover>

                    {/* Reset Button */}
                    {(startDateValue || endDateValue || sessionId) && (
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

export default FlightsTable;
