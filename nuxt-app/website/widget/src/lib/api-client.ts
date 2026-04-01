import axios from 'axios';
import i18n from "i18next";

const apiClient = axios.create({
    baseURL: 'https://testapi.hosbooking.com',
});

apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken'); // dynamically fetch
    config.headers.set('Authorization', token || '');
    config.headers.set('Domain', localStorage.getItem('domain') || 'test');
    config.headers.set('Token', 'front');
    config.headers.set('Accept-Language', i18n.language || 'en');
    config.headers.set('X-App-Type', 'PWA');
    return config;
});

export default apiClient;
