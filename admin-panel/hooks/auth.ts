import useSWR from 'swr'
import axios from '@/lib/axios'
import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { AxiosError } from 'axios'

interface User {
    id: number
    name: string
    email: string
    email_verified_at: string | null
}

interface ValidationErrors {
    [key: string]: string[]
}

interface AuthProps {
    middleware?: 'guest' | 'auth'
    redirectIfAuthenticated?: string
}

interface RegisterProps {
    setErrors: (errors: ValidationErrors) => void
    name: string
    email: string
    password: string
    password_confirmation: string
}

interface LoginProps {
    setErrors: (errors: ValidationErrors) => void
    setStatus: (status: string | null) => void
    email: string
    password: string
    remember?: boolean
}

interface ForgotPasswordProps {
    setErrors: (errors: ValidationErrors) => void
    setStatus: (status: string | null) => void
    email: string
}

interface ResetPasswordProps {
    setErrors: (errors: ValidationErrors) => void
    setStatus: (status: string | null) => void
    email: string
    password: string
    password_confirmation: string
}

interface ResendEmailVerificationProps {
    setStatus: (status: string) => void
}

export const useAuth = ({ middleware, redirectIfAuthenticated }: AuthProps = {}) => {
    const router = useRouter()
    const params = useParams()

    const { data: user, error, mutate } = useSWR<User>(
        '/api/user',
        async () => {
            try {
                const res = await axios.get<User>('/api/user')
                return res.data
            } catch (error) {
                const axiosError = error as AxiosError

                if (axiosError.response?.status === 409) {
                    router.push('/verify-email')
                }

                throw error
            }
        },
    )

    const csrf = () => axios.get('/sanctum/csrf-cookie')

    const register = async ({ setErrors, ...props }: RegisterProps) => {
        await csrf()

        setErrors({})

        axios
            .post('/register', props)
            .then(() => mutate())
            .catch((error: AxiosError<{ errors: ValidationErrors }>) => {
                if (error.response?.status !== 422) throw error
                setErrors(error.response.data.errors)
            })
    }

    const login = async ({ setErrors, setStatus, ...props }: LoginProps) => {
        await csrf()

        setErrors({})
        setStatus(null)

        axios
            .post('/login', props)
            .then(() => mutate())
            .catch((error: AxiosError<{ errors: ValidationErrors }>) => {
                if (error.response?.status !== 422) throw error
                setErrors(error.response.data.errors)
            })
    }

    const forgotPassword = async ({ setErrors, setStatus, email }: ForgotPasswordProps) => {
        await csrf()

        setErrors({})
        setStatus(null)

        axios
            .post<{ status: string }>('/forgot-password', { email })
            .then(response => setStatus(response.data.status))
            .catch((error: AxiosError<{ errors: ValidationErrors }>) => {
                if (error.response?.status !== 422) throw error
                setErrors(error.response.data.errors)
            })
    }

    const resetPassword = async ({ setErrors, setStatus, ...props }: ResetPasswordProps) => {
        await csrf()

        setErrors({})
        setStatus(null)

        axios
            .post<{ status: string }>('/reset-password', { token: params.token, ...props })
            .then(response =>
                router.push('/login?reset=' + btoa(response.data.status)),
            )
            .catch((error: AxiosError<{ errors: ValidationErrors }>) => {
                if (error.response?.status !== 422) throw error
                setErrors(error.response.data.errors)
            })
    }

    const resendEmailVerification = ({ setStatus }: ResendEmailVerificationProps) => {
        axios
            .post<{ status: string }>('/email/verification-notification')
            .then(response => setStatus(response.data.status))
    }

    const logout = async () => {
        if (!error) {
            await axios.post('/logout').then(() => mutate())
        }

        window.location.pathname = '/login'
    }

    useEffect(() => {
        if (middleware === 'guest' && redirectIfAuthenticated && user)
            router.push(redirectIfAuthenticated)

        if (middleware === 'auth' && user && !user.email_verified_at)
            router.push('/verify-email')

        if (
            window.location.pathname === '/verify-email' &&
            user?.email_verified_at
        )
            router.push(redirectIfAuthenticated || '/')

        if (middleware === 'auth' && error) logout()
    }, [user, error])

    return {
        user,
        register,
        login,
        forgotPassword,
        resetPassword,
        resendEmailVerification,
        logout,
    }
}