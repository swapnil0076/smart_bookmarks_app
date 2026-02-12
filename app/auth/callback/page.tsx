import { Suspense } from 'react'
import AuthCallbackClient from './AuthCallbackClient'

export default function AuthCallbackPage() {
    return (
        <Suspense
            fallback={
                <div className="app-theme-bg flex min-h-screen items-center justify-center px-4">
                    <div className="w-full max-w-md rounded-2xl border border-violet-200/70 bg-white/90 p-6 text-center shadow-lg">
                        <h1 className="font-editor text-xl font-semibold text-violet-900">
                            Completing Login
                        </h1>
                        <p className="mt-3 text-sm text-violet-900/80">Please wait...</p>
                    </div>
                </div>
            }
        >
            <AuthCallbackClient />
        </Suspense>
    )
}
