'use client'

import { createClient } from '@/lib/supabase'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

export default function AuthCallbackClient() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const supabase = useMemo(() => createClient(), [])
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const code = searchParams.get('code')

    useEffect(() => {
        if (!code) {
            return
        }

        const completeLogin = async () => {
            const { error } = await supabase.auth.exchangeCodeForSession(code)

            if (error) {
                setErrorMessage(error.message)
                return
            }

            router.replace('/')
        }

        void completeLogin()
    }, [code, router, supabase])

    return (
        <div className="app-theme-bg flex min-h-screen items-center justify-center px-4">
            <div className="w-full max-w-md rounded-2xl border border-violet-200/70 bg-white/90 p-6 text-center shadow-lg">
                {errorMessage ? (
                    <>
                        <h1 className="font-editor text-xl font-semibold text-violet-900">Login Failed</h1>
                        <p className="mt-3 text-sm text-violet-900/80">{errorMessage}</p>
                        <button
                            onClick={() => router.replace('/')}
                            className="mt-5 rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-800"
                        >
                            Back to Home
                        </button>
                    </>
                ) : (
                    <>
                        <h1 className="font-editor text-xl font-semibold text-violet-900">Completing Login</h1>
                        <p className="mt-3 text-sm text-violet-900/80">
                            {code ? 'Please wait...' : 'Missing OAuth code. Please try login again.'}
                        </p>
                        {!code ? (
                            <button
                                onClick={() => router.replace('/')}
                                className="mt-5 rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-800"
                            >
                                Back to Home
                            </button>
                        ) : null}
                    </>
                )}
            </div>
        </div>
    )
}
