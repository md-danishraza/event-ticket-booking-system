import { createApi, type BaseQueryFn } from '@reduxjs/toolkit/query/react';
import type { AxiosError, AxiosRequestConfig } from 'axios';
import { api } from '@/lib/api';

export interface AxiosQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
}

export interface ApiQueryError {
  status?: number;
  data: { message?: string | string[] } | string;
}

const axiosBaseQuery: BaseQueryFn<AxiosQueryArgs, unknown, ApiQueryError> = async ({
  url,
  method = 'GET',
  data,
  params,
}) => {
  try {
    const result = await api.request({ url, method, data, params });
    return { data: result.data };
  } catch (err) {
    const error = err as AxiosError<{ message?: string | string[] }>;
    return {
      error: {
        status: error.response?.status,
        data: error.response?.data ?? error.message,
      },
    };
  }
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  tagTypes: ['Events', 'Bookings'],
  endpoints: () => ({}),
});
