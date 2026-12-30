import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Sparkles } from 'lucide-react'
import { useStore } from '@/context/StoreContext'
import { isSupabaseConfigured } from '@/services/supabaseClient'
import { Button } from '@/components/ui/Button'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  city: z.string().min(2, 'Enter your city'),
  role: z.enum(['buyer', 'seller', 'both']),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

export function AuthPage() {
  const navigate = useNavigate()
  const { users, loginDemoUser, loginWithEmail, registerUser } = useStore()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [authError, setAuthError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'aarav.demo@rewear.in', password: '' },
  })

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', city: 'Mumbai', role: 'both' },
  })

  const onLogin = async (values: LoginValues) => {
    setAuthError('')
    setSubmitting(true)
    const res = await loginWithEmail(values.email, values.password)
    setSubmitting(false)
    if (!res.ok) {
      setAuthError(res.error || 'Sign in failed')
      return
    }
    navigate('/profile')
  }

  const onRegister = async (values: RegisterValues) => {
    setAuthError('')
    setSubmitting(true)
    const res = await registerUser(values)
    setSubmitting(false)
    if (!res.ok) {
      setAuthError(res.error || 'Registration failed')
      return
    }
    navigate('/profile')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-[16px] border border-[#E8E6E0] bg-white p-6 sm:p-8">
        <div className="text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#25352B] font-heading text-lg font-bold text-white">
            R
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold text-[#20231F]">
            {mode === 'login' ? 'Welcome back to ReWear' : 'Create your ReWear account'}
          </h1>
          <p className="mt-1 text-xs text-[#77776F]">
            {isSupabaseConfigured
              ? 'Connected to Supabase Authentication'
              : 'Fashion deserves a second life · Local Demo Mode'}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full border border-[#E8E6E0] bg-[#F8F7F3] p-1">
          <button
            type="button"
            onClick={() => {
              setAuthError('')
              setMode('login')
            }}
            className={`rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
              mode === 'login' ? 'bg-white text-[#20231F] shadow-xs' : 'text-[#77776F]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthError('')
              setMode('register')
            }}
            className={`rounded-full py-1.5 text-xs font-semibold cursor-pointer ${
              mode === 'register' ? 'bg-white text-[#20231F] shadow-xs' : 'text-[#77776F]'
            }`}
          >
            Register
          </button>
        </div>

        {authError && (
          <p className="mt-4 rounded-[10px] bg-[#F6EBE4] px-3 py-2 text-xs text-[#8E5330]">
            {authError}
          </p>
        )}

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(onLogin)} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input
                type="email"
                {...loginForm.register('email')}
                className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm focus:border-[#25352B] focus:outline-none"
              />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs text-[#9E3B33]">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password (min 6 chars)"
                  {...loginForm.register('password')}
                  className="h-11 w-full rounded-[10px] border border-[#E8E6E0] pl-3.5 pr-10 text-sm focus:border-[#25352B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77776F] hover:text-[#20231F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-[#9E3B33]">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(onRegister)} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium">Full Name</label>
              <input
                type="text"
                {...registerForm.register('name')}
                placeholder="e.g. Priya Menon"
                className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm"
              />
              {registerForm.formState.errors.name && (
                <p className="mt-1 text-xs text-[#9E3B33]">
                  {registerForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input
                type="email"
                {...registerForm.register('email')}
                placeholder="you@example.com"
                className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3.5 text-sm"
              />
              {registerForm.formState.errors.email && (
                <p className="mt-1 text-xs text-[#9E3B33]">
                  {registerForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create password (min 6 chars)"
                  {...registerForm.register('password')}
                  className="h-11 w-full rounded-[10px] border border-[#E8E6E0] pl-3.5 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77776F] hover:text-[#20231F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {registerForm.formState.errors.password && (
                <p className="mt-1 text-xs text-[#9E3B33]">
                  {registerForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium">City</label>
                <input
                  type="text"
                  {...registerForm.register('city')}
                  className="h-11 w-full rounded-[10px] border border-[#E8E6E0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">I want to</label>
                <select
                  {...registerForm.register('role')}
                  className="h-11 w-full rounded-[10px] border border-[#E8E6E0] bg-white px-2.5 text-sm"
                >
                  <option value="both">Buy &amp; Sell</option>
                  <option value="buyer">Buy</option>
                  <option value="seller">Sell</option>
                </select>
              </div>
            </div>
            <Button type="submit" fullWidth disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        )}

        {/* 1-Click Demo Accounts */}
        {!isSupabaseConfigured && (
          <div className="mt-7 border-t border-[#E8E6E0] pt-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#25352B]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#B97850]" />
                1-Click Demo Sign-In
              </span>
              <span className="text-[10px] font-normal text-[#77776F]">
                Demo pw: demo1234
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {users.slice(0, 4).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    loginDemoUser(u.id)
                    navigate('/profile')
                  }}
                  className="flex items-center gap-2 rounded-[10px] border border-[#E8E6E0] bg-[#F8F7F3] p-2 text-left text-xs hover:border-[#25352B] cursor-pointer"
                >
                  <img
                    src={u.avatar_url}
                    alt={u.name}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#20231F]">
                      {u.name.split(' ')[0]}
                    </p>
                    <p className="truncate text-[10px] text-[#77776F]">{u.city}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
