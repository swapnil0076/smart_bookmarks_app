'use client'

import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

export default function AuthCallbackClient() {
    const router = useRouter()
    const supabase = useMemo(() => createClient(), [])
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    useEffect(() => {
        let isActive = true

        const waitForSession = async () => {
            // In PKCE flow, Supabase can auto-process the callback URL and set session.
            for (let attempt = 0; attempt < 20; attempt++) {
                const {
                    data: { session },
                } = await supabase.auth.getSession()

                if (!isActive) return
                if (session) {
                    router.replace('/')
                    return
                }

                await new Promise((resolve) => setTimeout(resolve, 150))
            }

            if (isActive) {
                setErrorMessage(
                    'Login session was not created. Try logging in again from Home.'
                )
            }
        }

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                router.replace('/')
            }
        })

        void waitForSession()

        return () => {
            isActive = false
            subscription.unsubscribe()
        }
    }, [router, supabase])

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
                        <p className="mt-3 text-sm text-violet-900/80">Please wait...</p>
                    </>
                )}
            </div>
        </div>
    )
}
