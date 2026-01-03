import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { API, type TableQuery } from '../api/API.ts';
import { notify } from '../utils/notify.ts';

export type PaginatedResponse<T> = {
    list: T[];
    totalItemsCount: number;
};

export type UsePaginatedQueryOptions<T> = {
    endpoint: string;
    queryKey: string | string[];
    page: number;
    pageSize: number;
    enabled?: boolean;
    sort?: string;
    filter?: string;
    onSuccess?: (data: PaginatedResponse<T>) => void;
    onError?: (error: unknown) => void;
};

/**
 * Reusable hook for fetching paginated data with TanStack Query
 * @template T - The type of items in the list
 */
export const usePaginatedQuery = <T = unknown>({
    endpoint,
    queryKey,
    page,
    pageSize,
    enabled = true,
    sort,
    filter,
    onSuccess,
    onError,
}: UsePaginatedQueryOptions<T>) => {
    const queryParams: TableQuery = {
        page,
        count: pageSize,
        ...(sort && { sort }),
        ...(filter && { filter }),
    };

    return useSuspenseQuery({
        queryKey: Array.isArray(queryKey) ? [...queryKey, queryParams] : [queryKey, queryParams],
        queryFn: async () => {
            const response = await API.getList<T>(endpoint, queryParams);
            const result: PaginatedResponse<T> = {
                list: response.data?.list ?? [],
                totalItemsCount: response.data?.totalItemsCount ?? 0,
            };
            onSuccess?.(result);
            return result;
        },
        enabled,
        onError,
    });
};

export type UseDeleteMutationOptions = {
    endpoint: string;
    queryKey: string | string[];
    onSuccess?: () => void;
    onError?: (error: unknown) => void;
    successMessage?: string;
    errorMessage?: string;
    getDeleteUrl?: (id: string | number) => string;
};

/**
 * Reusable hook for delete mutations with automatic refetch
 */
export const useDeleteMutation = ({
    endpoint,
    queryKey,
    onSuccess,
    onError,
    successMessage = 'آیتم با موفقیت حذف شد',
    errorMessage = 'خطا در حذف آیتم',
    getDeleteUrl,
}: UseDeleteMutationOptions) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string | number) => {
            const deleteEndpoint = getDeleteUrl ? getDeleteUrl(id) : `${endpoint}/${id}`;
            return await API.delete<unknown>(deleteEndpoint);
        },
        onSuccess: () => {
            // Invalidate and refetch all queries matching the queryKey
            queryClient.invalidateQueries({
                queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
            });
            notify(successMessage, 'success');
            onSuccess?.();
        },
        onError: (error: unknown) => {
            notify(errorMessage, 'error');
            onError?.(error);
        },
    });
};
