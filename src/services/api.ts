import axios from 'axios';

export function createAPI() {
  const api = axios.create({
    baseURL: 'https://14.design.htmlacademy.pro/six-cities',
    timeout: 5000,
  });
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('six-cities-token');
    if (token) {
      config.headers.set('X-Token', token);
    }
    return config;
  });
  return api;
}
