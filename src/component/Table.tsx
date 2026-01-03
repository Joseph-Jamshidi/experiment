import { AgGridReact } from 'ag-grid-react';
import { useCallback, useMemo, useRef } from 'react';
import type { ColDef, GridOptions, GridReadyEvent } from 'ag-grid-community';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import { AG_GRID_LOCALE_IR } from '@ag-grid-community/locale';
import 'ag-grid-community/styles/ag-theme-alpine.css';

ModuleRegistry.registerModules([AllCommunityModule]);

type TableProps<T> = {
    rowData: T[];
    columnDefs: ColDef[];
};

const Table = <T,>({ rowData, columnDefs }: TableProps<T>) => {
    const gridRef = useRef<AgGridReact>(null);
    const defaultColDef = useMemo<ColDef>(() => {
        return {
            filter: true,
        };
    }, []);

    const toPersianDigits = (num: number): string => {
        return num.toString().replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
    };

    const gridOptions = useMemo<GridOptions>(
        () => ({
            paginationPageSize: 3,
            paginationPageSizeSelector: [10, 20, 50, 100],
            paginationNumberFormatter: params => toPersianDigits(params.value),

            localeText: { ...AG_GRID_LOCALE_IR, pageSizeSelectorLabel: 'تعداد نمایش در صفحه' },
            theme: themeQuartz.withParams({
                headerBackgroundColor: '#506A8C',
                headerTextColor: '#fff',
                fontFamily: 'IRANSansFaNum',
            }),
            domLayout: 'autoHeight',
            rowHeight: 45,
            headerHeight: 45,
        }),
        [],
    );

    const onGridReady = useCallback((params: GridReadyEvent) => params.api.sizeColumnsToFit(), []);

    const handleNext = () => {
        const api: AgGridReact | null = gridRef.current;
        if (api) {
            if (api.api.paginationGetTotalPages() === api.api.paginationGetCurrentPage()) {
                console.log('last');
            }
            api.api.paginationGoToNextPage();
            console.log(api.api.paginationGetTotalPages());
            console.log(api.api.paginationGetCurrentPage());
        }
    };

    const handlePrev = () => {
        if (gridRef.current) {
            gridRef.current.api.paginationGoToPreviousPage();
        }

        //paginationGetCurrentPage
        //paginationGetTotalPages
        //paginationGoToFirstPage
        //paginationGoToLastPage
    };

    return (
        <div style={{ width: '100%', height: '100%' }} >
            <AgGridReact
                enableRtl={true}
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                gridOptions={gridOptions}
                onGridReady={onGridReady}
                ref={gridRef}
            />
            <button onClick={handleNext}>next</button>
            <button onClick={handlePrev}>prev</button>
        </div>
    );
};

export default Table;
