import { type AxiosError, type AxiosResponse, isAxiosError } from 'axios';
import { notify } from './notify.ts';

export const handleApiMessage = (apiResponse: AxiosResponse | AxiosError | Error | unknown) => {
    if (isAxiosError(apiResponse) && apiResponse.status === 401) {
        notify(apiResponse.message, 'error');
    }
};
