import { useEffect, useMemo, useState } from 'react'
import SettingsForm, { loadSettings } from './components/Settings'
import TweetCard from './components/TweetCard'
import { FETCH_INTERVAL } from './config'
import { fetchLatestTweets } from './lib/twitter'
import type { Settings, Tweet } from './types'

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canFetch = useMemo(
    () =>
      settings.bearerToken.trim().length > 0 && settings.usernames.length > 0,
    [settings]
  )

  async function refresh() {
    if (!canFetch) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetchLatestTweets(settings)
      setTweets(res)
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch tweets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    const id = setInterval(refresh, FETCH_INTERVAL)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.bearerToken, settings.usernames.join(',')])

  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Tweet Para Deck</h1>
        <div className="text-xs text-gray-500">Auto-refresh every 10 min</div>
      </header>

      <section className="mb-6 rounded-lg border bg-white p-4">
        <SettingsForm value={settings} onChange={setSettings} />
        {canFetch ? (
          <div className="mt-2 text-xs text-gray-500">
            Ready. Click Save to apply changes.
          </div>
        ) : (
          <div className="mt-2 text-xs text-red-600">
            Enter token and usernames to start.
          </div>
        )}
      </section>

      <section>
        {loading && <div className="mb-3 text-sm">Loading...</div>}
        {error && (
          <div className="mb-3 rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {tweets.map((t) => (
            <TweetCard key={t.id} t={t} />
          ))}
        </div>
        {!loading && tweets.length === 0 && canFetch && !error && (
          <div className="mt-3 text-sm text-gray-500">
            No image tweets found.
          </div>
        )}
      </section>
    </div>
  )
}
