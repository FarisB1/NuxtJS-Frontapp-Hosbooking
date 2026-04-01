import axios, { AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import * as Sentry from '@sentry/react';
import i18n from '@/i18n';

// const apiBase = import.meta.env.VITE_API_URL?.toString() || 'https://api.hosbooking.com';

const apiClient = axios.create();

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    // let domain = typeof window !== 'undefined' ? localStorage.getItem('domain') : null;
    let domain = '';
    let apiUrl = '';
    if (location.hostname === 'localhost') {
        apiUrl = 'http://localhost/works/HosBookEngine/api/'
        apiUrl = 'https://api.hosbooking.com/'
        domain = 'demo';
    } else if (location.hostname === 'test.hosbooking.net') {
        apiUrl = 'https://testapi.hosbooking.com/'
        domain = 'test';
    } else {
        apiUrl = 'https://api.hosbooking.com/'
        domain = location.hostname.slice(0, location.hostname.indexOf('.'));
    }
    config.baseURL = apiUrl;
    // Normalize to AxiosHeaders to avoid TS2322 and use .set()
    const headers = (config.headers = AxiosHeaders.from(config.headers));
    headers.set('Domain', `${domain}`);
    headers.set('Token', 'front');
    headers.set('Accept-Language', i18n?.language || 'en');
    headers.set('X-App-Type', 'PWA');
    Sentry.addBreadcrumb({
        category: 'http',
        type: 'http',
        level: 'info',
        message: 'API request',
        data: {
            method: (config.method || 'get').toUpperCase(),
            url: `${config.baseURL || ''}${config.url || ''}`
        },
    });
    return config;
});

apiClient.interceptors.response.use(
    (res) => {
        Sentry.addBreadcrumb({
            category: 'http',
            type: 'http',
            level: 'info',
            message: 'API response',
            data: { status: res.status, url: res.config?.url },
        });
        return res;
    },
    (err) => {
        const url = err?.config?.url;
        const method = err?.config?.method?.toUpperCase();
        const status = err?.response?.status;
        const safeMessage =
            err?.response?.data?.message || err?.message || 'API error (unknown message)';

        Sentry.captureException(err, {
            tags: {
                source: 'axios',
                endpoint: url || 'unknown',
                method: method || 'UNKNOWN',
                status: String(status ?? 'NO_STATUS'),
            },
            extra: {
                request: {
                    url,
                    method,
                    headers: AxiosHeaders.from(err?.config?.headers).toJSON?.(),
                },
                response: { status, message: safeMessage },
            },
        });

        return Promise.reject(err);
    },
);

export default apiClient;
