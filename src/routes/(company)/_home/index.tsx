import { createFileRoute } from '@tanstack/react-router';
import { WithoutDeleteExample } from '../../../component/ReusableTable.example.tsx';

export const Route = createFileRoute('/(company)/_home/')({
    component: RouteComponent,
    validateSearch: search => ({
        page: Number(search.page ?? 0),
        pageSize: Number(search.count ?? 10),
    }),
    // loader: () => API.getList<Company>('companies'),
});

function RouteComponent() {
    return (
        <div className='flex items-center justify-center'>
            <WithoutDeleteExample />
        </div>
    );
}
