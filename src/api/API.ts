import AxiosInstance from './axiosConfig';
import { handleApiMessage } from '../utils/handleApiMessage.ts';

type ApiListResponse<T> = {
    data: {
        list: T[];
        totalItemsCount?: number;
    };
};

export type TableQuery = {
    page: number;
    count: number;
    sort?: string;
    filter?: string;
};

const request = async <Res, Req = unknown>(
    method: 'get' | 'post' | 'put' | 'delete',
    endpoint: string,
    data?: Req,
    params?: TableQuery,
): Promise<Res> => {
    try {
        const res = await AxiosInstance.request<Res>({
            url: 'https://devapi.negargroupe.ir/v1/api/' + endpoint,
            method,
            data,
            params,
        });

        return res.data;
    } catch (e) {
        handleApiMessage(e);
        throw e;
    }
};

export const API = {
    get: <Res>(endpoint: string, params?: Record<string, string>) =>
        request<Res>('get', endpoint, undefined, params),

    getById: <Res>(endpoint: string, params?: Record<string, string>) =>
        request<Res>('get', endpoint, undefined, params),

    getList: async <T>(endpoint: string, params?: TableQuery) =>
        request<ApiListResponse<T>>('get', endpoint, undefined, params),

    post: <Res, Req = unknown>(endpoint: string, body: Req) =>
        request<Res, Req>('post', endpoint, body),

    put: <Res, Req = unknown>(endpoint: string, body: Req) =>
        request<Res, Req>('put', endpoint, body),

    delete: <Res>(endpoint: string) => request<Res>('delete', endpoint),
};
