'use client'

import { useAuth } from '@/context/AuthContext'
import { createClient } from '@/lib/supabase'
import { useEffect, useMemo, useState } from 'react'

type Bookmark = {
    id: string
    title: string
    url: string
    created_at: string
}

export default function Home() {
    const { user, loading, signInWithGoogle, signOut } = useAuth()
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [title, setTitle] = useState('')
    const [url, setUrl] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        if (!user) return

        let isActive = true

        const loadBookmarks = async () => {
            const { data } = await supabase
                .from('bookmarks')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })

            if (data && isActive) setBookmarks(data)
        }
        void loadBookmarks()

        const channel = supabase
            .channel(`bookmarks-changes-${user.id}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                },
                () => {
                    void loadBookmarks()
                }
            )
            .subscribe()

        return () => {
            isActive = false
            supabase.removeChannel(channel)
        }
    }, [supabase, user])

    const addBookmark = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title || !url || !user) return

        setIsSubmitting(true)
        const normalizedUrl = url.startsWith('http') ? url : `https://${url}`
        const { data, error } = await supabase
            .from('bookmarks')
            .insert([
                {
                    user_id: user.id,
                    title,
                    url: normalizedUrl,
                },
            ])
            .select('*')
            .single()

        if (!error) {
            if (data) {
                setBookmarks((prev) => [data as Bookmark, ...prev.filter((bookmark) => bookmark.id !== data.id)])
            }
            setTitle('')
            setUrl('')
        }
        setIsSubmitting(false)
    }

    const deleteBookmark = async (id: string) => {
        const { error } = await supabase.from('bookmarks').delete().eq('id', id)
        if (!error) {
            setBookmarks((prev) => prev.filter((bookmark) => bookmark.id !== id))
        }
    }

    return (
        <div className="min-h-screen app-theme-bg">
            <header className="border-b border-violet-200/70 bg-white/80 backdrop-blur">
                <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
                    <h1 className="font-editor text-2xl font-semibold tracking-[0.16em] text-violet-900">
                        Bookmark
                    </h1>

                    {loading ? (
                        <div className="h-10 w-24 animate-pulse rounded-lg bg-violet-200/70" />
                    ) : user ? (
                        <div className="flex items-center gap-3">
                            <span className="hidden text-sm text-violet-900/85 sm:inline">{user.email}</span>
                            <button
                                onClick={signOut}
                                className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-800"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={signInWithGoogle}
                            className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-800"
                        >
                            Login
                        </button>
                    )}
                </div>
            </header>

            {loading ? (
                <main className="mx-auto flex max-w-5xl items-center justify-center px-4 py-20">
                    <p className="text-lg text-violet-900/80">Loading...</p>
                </main>
            ) : !user ? (
                <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-5xl items-center justify-center px-4 py-10">
                    <div className="w-full max-w-lg rounded-2xl border border-violet-200/70 bg-white/90 p-8 text-center shadow-xl">
                        <h2 className="font-editor text-3xl font-semibold text-violet-900">Smart Bookmark</h2>
                        <p className="mt-3 text-violet-900/80">
                            Purple and white themed bookmark manager with real-time sync.
                        </p>
                        <p className="mt-5 text-sm text-violet-900/70">
                            Click <span className="font-semibold">Login</span> at the top-right to continue.
                        </p>
                    </div>
                </main>
            ) : (
                <main className="mx-auto w-full max-w-5xl px-4 py-8">
                    <div className="mb-8 rounded-2xl border border-violet-200/70 bg-white/90 p-6 shadow-lg">
                        <h2 className="font-editor mb-4 text-xl font-semibold text-violet-900">Add Bookmark</h2>
                        <form onSubmit={addBookmark} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-violet-900/90">Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="My awesome website"
                                    required
                                    className="w-full rounded-lg border border-violet-200 bg-white px-4 py-2 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-300"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium text-violet-900/90">URL</label>
                                <input
                                    type="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    required
                                    className="w-full rounded-lg border border-violet-200 bg-white px-4 py-2 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-300"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full rounded-lg bg-violet-700 py-2 font-semibold text-white transition hover:bg-violet-800 disabled:opacity-60"
                            >
                                {isSubmitting ? 'Adding...' : 'Add Bookmark'}
                            </button>
                        </form>
                    </div>

                    <section className="space-y-4">
                        <h2 className="font-editor text-xl font-semibold text-violet-900">
                            Bookmarks ({bookmarks.length})
                        </h2>

                        {bookmarks.length === 0 ? (
                            <div className="rounded-2xl border border-violet-200/70 bg-white/90 p-8 text-center text-violet-900/75 shadow-md">
                                No bookmarks yet. Add your first one above.
                            </div>
                        ) : (
                            bookmarks.map((bookmark) => (
                                <article
                                    key={bookmark.id}
                                    className="rounded-xl border border-violet-200/70 bg-white/90 p-4 shadow-sm transition hover:shadow-md"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <h3 className="font-editor truncate text-lg font-semibold text-violet-900">
                                                {bookmark.title}
                                            </h3>
                                            <a
                                                href={bookmark.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block truncate text-sm text-violet-700 hover:underline"
                                            >
                                                {bookmark.url}
                                            </a>
                                            <p className="mt-1 text-xs text-violet-900/65">
                                                {new Date(bookmark.created_at).toLocaleDateString()}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => deleteBookmark(bookmark.id)}
                                            className="self-start rounded-md border border-violet-300 px-3 py-1.5 text-sm font-medium text-violet-800 transition hover:bg-violet-100"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))
                        )}
                    </section>
                </main>
            )}
        </div>
    )
}
