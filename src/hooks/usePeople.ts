// hooks/usePeople.ts
import { useInfiniteQuery } from '@tanstack/react-query';
import { API, type TableQuery } from '../api/API.ts';

export const usePeople = (tableParams: TableQuery) => {
    return useInfiniteQuery({
        // The queryKey must include all params to trigger a refetch on change
        queryKey: ['people', tableParams],
        initialPageParam: 0,
        queryFn: async ({ pageParam }) => {
            const res = await API.getList('companies', {
                ...tableParams,
                page: pageParam,
            });
            return {
                rows: res.data?.list ?? [],
                total: res.data?.totalItemsCount ?? 0,
            };
        },
        getNextPageParam: (lastPage, allPages) => {
            const loadedSoFar = allPages.flatMap(p => p.rows).length;
            return loadedSoFar < lastPage.total ? allPages.length + 1 : undefined;
        },
    });
};
