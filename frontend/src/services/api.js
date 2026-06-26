import axios from 'axios'

const API_URL = '/api'

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
})

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getMe: () => api.get('/auth/me'),
}

// Event Requirement APIs
export const eventRequirementAPI = {
    getAll: (params) => api.get('/event-requirements', { params }),
    getById: (id) => api.get(`/event-requirements/${id}`),
    create: (data) => api.post('/event-requirements', data),
    update: (id, data) => api.put(`/event-requirements/${id}`, data),
    delete: (id) => api.delete(`/event-requirements/${id}`),
}

// Seed API
export const seedAPI = {
    createAdmin: () => api.post('/seed/admin'),
}

export default api