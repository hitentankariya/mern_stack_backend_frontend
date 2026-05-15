import axios from 'axios';

// A common function to generate a secure random string
export const generateSecurityToken = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

// Create an Axios Instance
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// INTERCEPTOR: Automatically adds the token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    config.headers['x-security-token'] = generateSecurityToken();

    return config;
  },
  (error) => Promise.reject(error)
);


// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403) {

      // Optional: clear auth data
      localStorage.removeItem('token');

      // Redirect to login
      window.location.href = '/login';

      // React Router alternative:
      // navigate('/login')
    }

    return Promise.reject(error);
  }
);

export default api;