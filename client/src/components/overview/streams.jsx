import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2, Settings2 } from 'lucide-react';
import { format } from 'date-fns';
import DataTableColumnHeader from '../data-table/data-table-column-header';

const Streams = () => {
    const [page, setPage] = useState(1);
    const [fromDateValue, setFromDateValue] = useState(null);
    const [fromDate, setFromDate] = useState('NULL');
    const [limit, setLimit] = useState(10);
    const [sorting, setSorting] = useState([]);
    const [columnFilters, setColumnFilters] = useState([]);
    const [columnVisibility, setColumnVisibility] = useState({});
    const [productsLoading, setProductsLoading] = useState(false);
    const [productsFetching, setProductsFetching] = useState(false);

    // Memoize the static data to prevent re-creation on every render
    const data = useMemo(
        () => [
            {
                username: '/api/camera1',
                dateofjoining: '2024-06-01T10:00:00Z',
                status: 'Allowed',
                joinAmount: 100.0,
            },
            {
                username: '/api/camera2',
                dateofjoining: '2023-12-15T08:30:00Z',
                status: 'Blocked',
                joinAmount: 75.5,
            },
            {
                username: '/api/camera3',
                dateofjoining: '2025-01-20T14:45:00Z',
                status: 'Allowed',
                joinAmount: 120.25,
            },
            {
                username: '/api/camera4',
                dateofjoining: '2024-09-10T12:00:00Z',
                status: 'Blocked',
                joinAmount: 95.0,
            },
            {
                username: '/api/camera5',
                dateofjoining: '2025-07-10T09:15:00Z',
                status: 'Allowed',
                joinAmount: 110.75,
            },
        ],
        []
    );

    // Memoize columns to prevent re-creation on every render
    const columns = useMemo(
        () => [
            {
                id: 'serialNo',
                header: 'S.No',
                cell: ({ row }) => (page - 1) * limit + row.index + 1,
            },
            {
                accessorKey: 'username',
                header: ({ column }) => <DataTableColumnHeader column={column} title="Endpoint" />,
                cell: ({ row }) => <div className="font-medium">{row.getValue('username')}</div>,
                cell: ({ row }) => <div className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800`}>{row.getValue('username')}</div>,
            },
            {
                accessorKey: 'dateofjoining',
                header: ({ column }) => <DataTableColumnHeader column={column} title="Last Updated" />,
                cell: ({ row }) => <div className="text-nowrap text-slate-600 text-sm">{format(new Date(row.getValue('dateofjoining')), 'MMM do, yyyy')}</div>,
            },
            {
                accessorKey: 'status',
                header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />,
                cell: ({ row }) => (
                    <div
                        className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-medium ${
                            row.getValue('status') === 'Allowed' ? 'bg-[#eff4f0] text-emerald-800' : 'bg-[#fbebe9] text-red-800'
                        }`}
                    >
                        {row.getValue('status')}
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
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        state: {
            columnFilters,
            columnVisibility,
        },
        enableSorting: false, // <--- Disables sorting globally
    });

    const handlePreviousPage = () => {
        if (page > 1) {
            setPage((prev) => prev - 1);
        }
    };

    const handleNextPage = () => {
        if (page < totalPages) {
            setPage((prev) => prev + 1);
        }
    };

    const handleFromDateChange = (date) => {
        setFromDateValue(date);
        setFromDate(date ? format(date, 'yyyy-MM-dd') : 'NULL');
        setPage(1);
    };

    const handleResetFilters = () => {
        setFromDateValue(null);
        setFromDate('NULL');
        setPage(1);
    };

    const totalPages = Math.ceil(data.length / limit);

    return (
        <div className="w-full bg-white p-6 rounded-lg shadow-sm border border-gray-300">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                <div className="text-gray-900 text-2xl font-bold">Allowed Streams</div>
                <div className="flex flex-col md:flex-row w-full lg:w-auto gap-3">
                    {/* From Date Selector */}
                    <div className="flex-1 lg:flex-none">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full min-w h-8 justify-start text-left font-normal bg-white border-gray-300 hover:bg-orange-50 hover:border-orange-300">
                                    <CalendarIcon className="mr-2 h-4 w-4 text-gray-700" />
                                    {fromDateValue ? (
                                        <span className="text-gray-900 text-xs font-medium">{format(fromDateValue, 'PPP')}</span>
                                    ) : (
                                        <span className="text-gray-700 text-xs font-medium">Select Date</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-white border-gray-200" align="start">
                                <Calendar mode="single" selected={fromDateValue} onSelect={handleFromDateChange} initialFocus className="bg-white" />
                            </PopoverContent>
                        </Popover>
                    </div>

                    {/* Reset Button */}
                    {fromDateValue && (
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
                                .map((column) => {
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={column.id}
                                            className="capitalize text-gray-700 hover:bg-orange-50"
                                            checked={column.getIsVisible()}
                                            onCheckedChange={(value) => column.toggleVisibility(!!value)}
                                        >
                                            {column.id}
                                        </DropdownMenuCheckboxItem>
                                    );
                                })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Active Filters Display */}
            {fromDateValue && (
                <div className="bg-orange-50 p-3 rounded-lg mb-4 flex items-center border border-orange-200">
                    <span className="text-orange-600 mr-2 text-sm font-medium">Active Filters:</span>
                    <div className="flex gap-2 flex-wrap">
                        {fromDateValue && (
                            <span className="bg-orange-100 text-orange-800 text-xs py-1 px-2 rounded-md flex items-center border border-orange-200">From: {format(fromDateValue, 'MMM d, yyyy')}</span>
                        )}
                    </div>
                </div>
            )}

            <div className="overflow-hidden shadow-sm">
                <Table className="min-w-[500px]">
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead className="text-gray-400 font-semibold border-orange-600" key={header.id}>
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {productsLoading || productsFetching ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-32 text-center">
                                    <Loader2 size={30} className="animate-spin my-5 mx-auto text-orange-500" />
                                    <div className="text-gray-600 mt-2">Loading transactions...</div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row, index) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && 'selected'}
                                    className="hover:bg-orange-50 border-b border-gray-200 transition-colors"
                                    style={{ backgroundColor: index % 2 === 0 ? '#ffffff' : '#fafafa' }}
                                >
                                    {row.getVisibleCells().map((cell) => {
                                        return (
                                            <TableCell key={cell.id} className="text-gray-900">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        );
                                    })}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow className="hover:bg-transparent">
                                <TableCell colSpan={columns.length} className="text-center py-10">
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <div className="rounded-full bg-orange-100 p-3">
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path
                                                    d="M3 10H21M7 3V5M17 3V5M6.2 21H17.8C18.9201 21 19.4802 21 19.908 20.782C20.2843 20.5903 20.5903 20.2843 20.782 19.908C21 19.4802 21 18.9201 21 17.8V8.2C21 7.07989 21 6.51984 20.782 6.09202C20.5903 5.71569 20.2843 5.40973 19.908 5.21799C19.4802 5 18.9201 5 17.8 5H6.2C5.0799 5 4.51984 5 4.09202 5.21799C3.71569 5.40973 3.40973 5.71569 3.21799 6.09202C3 6.51984 3 7.07989 3 8.2V17.8C3 18.9201 3 19.4802 3.21799 19.908C3.40973 20.2843 3.71569 20.5903 4.09202 20.782C4.51984 21 5.0799 21 6.2 21Z"
                                                    stroke="#ea580c"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        </div>
                                        <div className="font-medium text-gray-900">No transactions found</div>
                                        <div className="text-gray-500 text-sm">Try adjusting your date filters</div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-end space-x-2 py-4 mt-2">
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="default"
                        onClick={handlePreviousPage}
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
                        onClick={handleNextPage}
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

export default Streams;
