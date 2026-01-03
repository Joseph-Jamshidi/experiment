import { toast, type ToastOptions } from 'react-toastify';

type ToastType = 'error' | 'success' | 'info' | 'warning';

export const notify = (text: string, type: ToastType, options?: Partial<ToastOptions>) => {
    const toastFn = {
        error: toast.error,
        success: toast.success,
        info: toast.info,
        warning: toast.warning,
    }[type];

    const toastOptions: ToastOptions = {
        position: options?.position || 'top-right',
        autoClose: options?.autoClose || 2500,
        hideProgressBar: options?.hideProgressBar || false,
        closeOnClick: options?.closeOnClick || true,
        pauseOnHover: options?.pauseOnHover || true,
        draggable: options?.draggable || false,
        progress: options?.progress || undefined,
        theme: options?.theme || 'light',
    };

    toastFn(text, {
        ...toastOptions,
        ...options,
    });
};
