import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { notify } from '../utils/notify.ts';
import { redirect } from '@tanstack/react-router';

export interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
    withoutLoading?: boolean;
}

const BASE_URL = import.meta.env.VITE_BASE_URL;

const AxiosInstance = axios.create({
    baseURL: BASE_URL,
    headers: {
        Accept: 'application/json',
    },
});

AxiosInstance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('access_token');
        if (token && config.headers) config.headers.set('Authorization', `Bearer ${token}`);
        return config;
    },
    (error: AxiosError) => Promise.reject(error),
);

AxiosInstance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;

        if (error.response?.status === 401 && !originalRequest._retry) {
            localStorage.removeItem('access_token');
            originalRequest._retry = true;
            throw redirect({ to: '/login' });
        }

        if (error.response?.status === 403 && !originalRequest._retry) {
            originalRequest._retry = true;
            notify('شما به این قسمت دسترسی ندارد', 'error');
        }

        return Promise.reject(error);
    },
);

export default AxiosInstance;
