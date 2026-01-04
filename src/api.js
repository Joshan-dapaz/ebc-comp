import axios from 'axios';

// Create an Axios instance with your Django backend URL
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
});

const API_URL = "nonprovocatively-stylistic-dexter.ngrok-free.dev"; // Use your actual Backend Ngrok URL

// Interceptor: Automatically adds the Token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

export default api;