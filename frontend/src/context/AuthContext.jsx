import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const AUTH_TOKEN_KEY = 'token'
const AUTH_USER_KEY = 'user'
const API_URL = '/api/auth'

const AuthContext = createContext()

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isInitialized, setIsInitialized] = useState(false)

    const initAuth = useCallback(async () => {
        const storedToken = localStorage.getItem(AUTH_TOKEN_KEY)
        const storedUser = localStorage.getItem(AUTH_USER_KEY)

        if (storedToken && storedUser) {
            setToken(storedToken)
            setUser(JSON.parse(storedUser))
            setIsAuthenticated(true)

            // Verify token is still valid
            try {
                const response = await axios.get(`${API_URL}/me`, {
                    headers: { Authorization: `Bearer ${storedToken}` }
                })
                setUser(response.data.user)
                localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.data.user))
            } catch (err) {
                // Token expired or invalid
                localStorage.removeItem(AUTH_TOKEN_KEY)
                localStorage.removeItem(AUTH_USER_KEY)
                setUser(null)
                setToken(null)
                setIsAuthenticated(false)
            }
        }
        setIsInitialized(true)
        setLoading(false)
    }, [])

    useEffect(() => {
        initAuth()
    }, [initAuth])

    const loginUser = async (credentials) => {
        setLoading(true)
        setError(null)
        try {
            const response = await axios.post(`${API_URL}/login`, credentials)
            if (response.data.token) {
                localStorage.setItem(AUTH_TOKEN_KEY, response.data.token)
                localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.data.user))
                setToken(response.data.token)
                setUser(response.data.user)
                setIsAuthenticated(true)
            }
            return response.data
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Login failed'
            setError(errorMsg)
            throw err
        } finally {
            setLoading(false)
        }
    }

    const registerUser = async (userData) => {
        setLoading(true)
        setError(null)
        try {
            const response = await axios.post(`${API_URL}/register`, userData)
            if (response.data.token) {
                localStorage.setItem(AUTH_TOKEN_KEY, response.data.token)
                localStorage.setItem(AUTH_USER_KEY, JSON.stringify(response.data.user))
                setToken(response.data.token)
                setUser(response.data.user)
                setIsAuthenticated(true)
            }
            return response.data
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Registration failed'
            setError(errorMsg)
            throw err
        } finally {
            setLoading(false)
        }
    }

    const logoutUser = () => {
        localStorage.removeItem(AUTH_TOKEN_KEY)
        localStorage.removeItem(AUTH_USER_KEY)
        setUser(null)
        setToken(null)
        setIsAuthenticated(false)
        setError(null)
    }

    const clearError = () => setError(null)

    const hasPermission = (permission) => {
        if (!user) return false
        if (user.role === 'SUPER_ADMIN') return true
        if (user.role === 'ADMIN') return true
        return false
    }

    const value = {
        user,
        token,
        loading,
        error,
        isAuthenticated,
        isInitialized,
        login: loginUser,
        register: registerUser,
        logout: logoutUser,
        clearError,
        hasPermission,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}