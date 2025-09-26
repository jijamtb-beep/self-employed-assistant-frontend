// Файл: frontend/src/api.js
// ЭТОТ ФАЙЛ ОСТАЕТСЯ БЕЗ ИЗМЕНЕНИЙ.
// Его текущая конфигурация отлично подходит.
import axios from 'axios';

// Создаем экземпляр axios с базовой конфигурацией
const apiClient = axios.create({
  baseURL: `${process.env.REACT_APP_API_URL}/api`, // Возвращаем /api сюда
});

// Добавляем "interceptor", который будет автоматически прикреплять
// токен к каждому запросу, если он есть в localStorage.
apiClient.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  error => Promise.reject(error)
);

export default apiClient;