/**
 * Example usage of ReusableTable component
 *
 * This file demonstrates how to use the ReusableTable component
 * with different configurations.
 */

import ReusableTable, { type ReusableTableRef } from './ReusableTable';
import type { ColDef } from 'ag-grid-community';
import { useRef } from 'react';

// Example 1: Basic usage
type User = {
    id: number;
    name: string;
    email: string;
    age: number;
};

export const BasicTableExample = () => {
    const columnDefs: ColDef<User>[] = [
        { field: 'id', headerName: 'شناسه', width: 100 },
        { field: 'name', headerName: 'نام', width: 150 },
        { field: 'email', headerName: 'ایمیل', width: 200 },
        { field: 'age', headerName: 'سن', width: 100 },
    ];

    return (
        <ReusableTable<User>
            endpoint='users'
            queryKey='users'
            columnDefs={columnDefs}
            pageSize={10}
        />
    );
};

// Example 2: With custom delete endpoint
export const CustomDeleteExample = () => {
    const columnDefs: ColDef<User>[] = [
        { field: 'id', headerName: 'شناسه', width: 100 },
        { field: 'name', headerName: 'نام', width: 150 },
        { field: 'email', headerName: 'ایمیل', width: 200 },
    ];

    return (
        <ReusableTable<User>
            endpoint='users'
            queryKey='users'
            columnDefs={columnDefs}
            pageSize={10}
            deleteEndpoint={id => `users/${id}/delete`} // Custom delete URL
            deleteSuccessMessage='کاربر با موفقیت حذف شد'
            deleteErrorMessage='خطا در حذف کاربر'
        />
    );
};

// Example 3: With ref for programmatic control
export const WithRefExample = () => {
    const tableRef = useRef<ReusableTableRef>(null);
    const columnDefs: ColDef<User>[] = [
        { field: 'id', headerName: 'شناسه', width: 100 },
        { field: 'name', headerName: 'نام', width: 150 },
    ];

    const handleRefresh = () => {
        tableRef.current?.refresh();
    };

    return (
        <div>
            <button onClick={handleRefresh}>بروزرسانی جدول</button>
            <ReusableTable<User>
                ref={tableRef}
                endpoint='users'
                queryKey='users'
                columnDefs={columnDefs}
                pageSize={10}
            />
        </div>
    );
};

// Example 4: Without delete button
export const WithoutDeleteExample = () => {
    const columnDefs: ColDef<User>[] = [
        { field: 'id', headerName: 'شناسه', width: 100 },
        { field: 'name', headerName: 'نام', width: 150 },
    ];

    return (
        <ReusableTable<User>
            endpoint='companies'
            queryKey='users'
            columnDefs={columnDefs}
            pageSize={10}
            onRowClick={params => console.log(params)}
            showDeleteButton={true}
        />
    );
};

// Example 5: With custom row ID and callbacks
export const AdvancedExample = () => {
    const columnDefs: ColDef<User>[] = [
        { field: 'id', headerName: 'شناسه', width: 100 },
        { field: 'name', headerName: 'نام', width: 150 },
    ];

    return (
        <ReusableTable<User>
            endpoint='users'
            queryKey={['users', 'list']} // Array query key
            columnDefs={columnDefs}
            pageSize={20}
            getRowId={params => `user-${params.data.id}`}
            onRowDelete={row => {
                console.log('Deleted row:', row);
            }}
            onDataLoaded={data => {
                console.log('Data loaded:', data);
            }}
            sort='name'
            filter='active'
        />
    );
};
