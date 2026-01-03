import React, {
    useCallback,
    useMemo,
    useRef,
    useState,
    useImperativeHandle,
    forwardRef,
} from 'react';
import { AgGridReact } from 'ag-grid-react';
import type {
    ColDef,
    GridOptions,
    GridReadyEvent,
    ICellRendererParams,
    GridApi,
    RowClickedEvent,
} from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import { AG_GRID_LOCALE_IR } from '@ag-grid-community/locale';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import {
    usePaginatedQuery,
    useDeleteMutation,
    type PaginatedResponse,
} from '../hooks/usePaginatedQuery';
import { notify } from '../utils/notify';

ModuleRegistry.registerModules([AllCommunityModule]);

export type ReusableTableProps<T = unknown> = {
    endpoint: string;
    queryKey: string | string[];
    columnDefs: ColDef<T>[];
    pageSize?: number;
    enabled?: boolean;
    sort?: string;
    filter?: string;
    deleteEndpoint?: string | ((id: string | number) => string);
    deleteSuccessMessage?: string;
    deleteErrorMessage?: string;
    onRowDelete?: (row: T) => void;
    onDataLoaded?: (data: PaginatedResponse<T>) => void;
    gridOptions?: Partial<GridOptions>;
    showDeleteButton?: boolean;
    deleteButtonLabel?: string;
    getRowId?: (params: { data: T }) => string;
    onRowClick?: (row: RowClickedEvent) => void;
    customPagination?: boolean;
    className?: string;
};

export type ReusableTableRef = {
    refresh: () => void;
    getApi: () => GridApi | null;
};

/**
 * Reusable AG Grid table component with TanStack Query, custom pagination, and delete functionality
 * @template T - The type of row data
 */
const ReusableTable = <T extends Record<string, unknown> = Record<string, unknown>>(
    {
        endpoint,
        queryKey,
        columnDefs,
        pageSize = 10,
        enabled = true,
        sort,
        filter,
        deleteEndpoint,
        deleteSuccessMessage,
        deleteErrorMessage,
        onRowDelete,
        onDataLoaded,
        gridOptions: customGridOptions,
        showDeleteButton = true,
        deleteButtonLabel = 'حذف',
        getRowId,
        customPagination = true,
        onRowClick,
        className = '',
    }: ReusableTableProps<T>,
    ref: React.Ref<ReusableTableRef>,
) => {
    const gridRef = useRef<AgGridReact>(null);
    const [currentPage, setCurrentPage] = useState(0);

    // Fetch paginated data
    const { data, isLoading, isFetching, refetch } = usePaginatedQuery<T>({
        endpoint,
        queryKey,
        page: currentPage,
        pageSize,
        enabled,
        sort,
        filter,
        onSuccess: onDataLoaded,
    });

    // Delete mutation
    const deleteMutation = useDeleteMutation({
        endpoint: typeof deleteEndpoint === 'string' ? deleteEndpoint : endpoint,
        queryKey,
        successMessage: deleteSuccessMessage,
        errorMessage: deleteErrorMessage,
        getDeleteUrl: typeof deleteEndpoint === 'function' ? deleteEndpoint : undefined,
        onSuccess: () => {
            // If current page becomes empty after deletion, go to previous page
            if (data && data.list.length === 1 && currentPage > 0) {
                setCurrentPage(prev => prev - 1);
            } else {
                refetch();
            }
        },
    });

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
        refresh: () => {
            refetch();
        },
        getApi: () => gridRef.current?.api ?? null,
    }));

    // Delete button cell renderer
    const deleteCellRenderer = useCallback(
        (params: ICellRendererParams<T>) => {
            if (!showDeleteButton) return null;

            const handleDelete = async () => {
                if (!params.data) return;

                // Try to get ID from common field names
                const id =
                    (params.data as T & { id?: string | number }).id ??
                    (params.data as T & { _id?: string | number })._id ??
                    getRowId?.({ data: params.data });

                if (!id) {
                    notify('شناسه ردیف یافت نشد', 'error');
                    return;
                }

                if (window.confirm('آیا از حذف این ردیف اطمینان دارید؟')) {
                    try {
                        await deleteMutation.mutateAsync(id);
                        onRowDelete?.(params.data);
                    } catch (error) {
                        console.log(error);
                        // Error is handled by the mutation
                    }
                }
            };

            return (
                <button
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    style={{
                        padding: '0 2px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: deleteMutation.isPending ? 'not-allowed' : 'pointer',
                        opacity: deleteMutation.isPending ? 0.6 : 1,
                        fontSize: '12px',
                    }}
                >
                    {deleteMutation.isPending ? 'در حال حذف...' : deleteButtonLabel}
                </button>
            );
        },
        [showDeleteButton, deleteMutation, deleteButtonLabel, getRowId, onRowDelete],
    );

    // Add delete column if enabled
    const finalColumnDefs = useMemo<ColDef<T>[]>(() => {
        const cols = [...columnDefs];
        if (showDeleteButton) {
            cols.push({
                headerName: 'عملیات',
                field: 'actions',
                cellRenderer: deleteCellRenderer,
                sortable: false,
                filter: false,
                resizable: false,
                pinned: 'left',
                width: 120,
                maxWidth: 120,
                minWidth: 120,
            });
        }
        return cols;
    }, [columnDefs, showDeleteButton, deleteCellRenderer]);

    const defaultColDef = useMemo<ColDef>(
        () => ({
            filter: true,
            sortable: true,
            resizable: true,
            cellClass: 'flex justify-center items-center text-center',
        }),
        [],
    );

    const toPersianDigits = (num: number): string => {
        return num.toString().replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
    };

    const gridOptions = useMemo<GridOptions>(
        () => ({
            pagination: !customPagination,
            paginationPageSize: pageSize,
            paginationPageSizeSelector: customPagination ? false : [10, 20, 50, 100],
            paginationNumberFormatter: params => toPersianDigits(params.value),
            localeText: {
                ...AG_GRID_LOCALE_IR,
                pageSizeSelectorLabel: 'تعداد نمایش در صفحه',
            },
            theme: themeQuartz.withParams({
                headerBackgroundColor: '#506A8C',
                headerTextColor: '#fff',
                fontFamily: 'IRANSansFaNum',
            }),
            domLayout: 'autoHeight',
            rowHeight: 45,
            headerHeight: 45,
            loading: isLoading || isFetching,
            ...customGridOptions,
        }),
        [pageSize, customPagination, isLoading, isFetching, customGridOptions],
    );

    const onGridReady = useCallback(
        (params: GridReadyEvent) => {
            params.api.sizeColumnsToFit();
            customGridOptions?.onGridReady?.(params);
        },
        [customGridOptions],
    );

    // Custom pagination handlers
    const totalPages = data ? Math.ceil(data.totalItemsCount / pageSize) : 0;
    const canGoNext = currentPage < totalPages - 1;
    const canGoPrev = currentPage > 0;

    const handlePageChange = useCallback(
        (newPage: number) => {
            if (newPage >= 0 && newPage < totalPages) {
                setCurrentPage(newPage);
            }
        },
        [totalPages],
    );

    const handleNext = useCallback(() => {
        if (canGoNext) {
            handlePageChange(currentPage + 1);
        }
    }, [canGoNext, currentPage, handlePageChange]);

    const handlePrev = useCallback(() => {
        if (canGoPrev) {
            handlePageChange(currentPage - 1);
        }
    }, [canGoPrev, currentPage, handlePageChange]);

    const handleFirst = useCallback(() => {
        handlePageChange(0);
    }, [handlePageChange]);

    const handleLast = useCallback(() => {
        handlePageChange(totalPages - 1);
    }, [handlePageChange, totalPages]);

    // Generate page numbers for pagination
    const getPageNumbers = useCallback(() => {
        const pages: number[] = [];
        const maxVisiblePages = 7;
        let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
        const endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(0, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    }, [currentPage, totalPages]);

    return (
        <div style={{ width: '100%', height: '100%' }} className={className}>
            <div style={{ width: '100%' }} className='ag-theme-quartz'>
                <AgGridReact<T>
                    ref={gridRef}
                    enableRtl={true}
                    rowData={data?.list ?? []}
                    columnDefs={finalColumnDefs}
                    defaultColDef={defaultColDef}
                    gridOptions={gridOptions}
                    onGridReady={onGridReady}
                    onRowClicked={onRowClick}
                    getRowId={getRowId}
                    loading={isLoading || isFetching}
                />
            </div>

            {customPagination && totalPages > 0 && (
                <div
                    style={{
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: '16px',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        onClick={handleFirst}
                        disabled={!canGoPrev}
                        style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid #bfbfbf',
                            background: !canGoPrev ? '#f5f5f5' : 'white',
                            color: !canGoPrev ? '#999' : '#333',
                            cursor: !canGoPrev ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                        }}
                    >
                        {'«'}
                    </button>

                    <button
                        onClick={handlePrev}
                        disabled={!canGoPrev}
                        style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid #bfbfbf',
                            background: !canGoPrev ? '#f5f5f5' : 'white',
                            color: !canGoPrev ? '#999' : '#333',
                            cursor: !canGoPrev ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                        }}
                    >
                        {'<'}
                    </button>

                    {getPageNumbers().map(pageNum => (
                        <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            style={{
                                padding: '8px 12px',
                                borderRadius: '6px',
                                border: '1px solid #bfbfbf',
                                background: currentPage === pageNum ? '#1a73e8' : 'white',
                                color: currentPage === pageNum ? 'white' : '#333',
                                cursor: 'pointer',
                                fontSize: '14px',
                                minWidth: '40px',
                            }}
                        >
                            {toPersianDigits(pageNum + 1)}
                        </button>
                    ))}

                    <button
                        onClick={handleNext}
                        disabled={!canGoNext}
                        style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid #bfbfbf',
                            background: !canGoNext ? '#f5f5f5' : 'white',
                            color: !canGoNext ? '#999' : '#333',
                            cursor: !canGoNext ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                        }}
                    >
                        {'>'}
                    </button>

                    <button
                        onClick={handleLast}
                        disabled={!canGoNext}
                        style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: '1px solid #bfbfbf',
                            background: !canGoNext ? '#f5f5f5' : 'white',
                            color: !canGoNext ? '#999' : '#333',
                            cursor: !canGoNext ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                        }}
                    >
                        {'»'}
                    </button>

                    <span
                        style={{
                            marginLeft: '16px',
                            fontSize: '14px',
                            color: '#666',
                        }}
                    >
                        صفحه {toPersianDigits(currentPage + 1)} از {toPersianDigits(totalPages)} (
                        {toPersianDigits(data?.totalItemsCount ?? 0)} مورد)
                    </span>
                </div>
            )}
        </div>
    );
};

// Forward ref with proper typing
const ReusableTableWithRef = forwardRef(ReusableTable) as <
    T extends Record<string, unknown> = Record<string, unknown>,
>(
    props: ReusableTableProps<T> & { ref?: React.Ref<ReusableTableRef> },
) => React.ReactElement;

export default ReusableTableWithRef;
