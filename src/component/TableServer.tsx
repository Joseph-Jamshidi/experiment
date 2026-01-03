import { AgGridReact } from 'ag-grid-react';
import {
    ModuleRegistry,
    AllCommunityModule,
    InfiniteRowModelModule,
    type IDatasource,
} from 'ag-grid-community';
import { usePeople } from '../hooks/usePeople.ts';

ModuleRegistry.registerModules([AllCommunityModule, InfiniteRowModelModule]);

const TableServer = ({ cols }) => {
    const { data, fetchNextPage, isFetching } = usePeople({ count: 4, page: 0 });
    const datasource: IDatasource = {
        getRows: async params => {
            // await fetchNextPage();

            const allRows = data?.pages.flatMap(page => page.rows) ?? [];
            console.log(data?.pages[0]?.rows.length);
            params.successCallback(
                allRows.slice(params.startRow, params.endRow),
                data?.pages[0]?.rows.length ?? -1,
            );
        },
    };
    const onGridReady = params => {
        params.api.setGridOption('datasource', datasource);
    };
    return (
        <div className='ag-theme-quartz' style={{ height: 600 }}>
            <AgGridReact
                rowModelType={'infinite'}
                columnDefs={cols}
                datasource={datasource}
                pagination={true}
                onGridReady={onGridReady}
            />
        </div>
    );
};

export default TableServer;
