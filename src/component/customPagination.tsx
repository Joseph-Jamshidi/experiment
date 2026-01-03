import { useSyncExternalStore } from 'react';
import type { GridApi } from 'ag-grid-community';
import { useRef } from 'react';

declare global {
    interface Window {
        _agGridApi?: GridApi;
    }
}

export const CustomPagination = () => {
    const api = window._agGridApi;

    if (!api) return null;

    const totalPages = api.paginationGetTotalPages();
    const current = api.paginationGetCurrentPage();

    const pages = Array.from({ length: totalPages }, (_, i) => i);

    return (
        <div
            style={{
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 12,
            }}
        >
            <button onClick={() => api.paginationGoToPreviousPage()}>{'<'}</button>

            {pages.map(p => (
                <button
                    key={p}
                    onClick={() => api.paginationGoToPage(p)}
                    style={{
                        padding: '6px 12px',
                        borderRadius: 10,
                        border: '1px solid #bfbfbf',
                        background: current === p ? '#1a73e8' : 'transparent',
                        color: current === p ? 'white' : 'black',
                        cursor: 'pointer',
                    }}
                >
                    {p + 1}
                </button>
            ))}

            <button onClick={() => api.paginationGoToNextPage()}>{'>'}</button>
        </div>
    );
};
