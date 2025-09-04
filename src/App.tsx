import { useEffect, useMemo, useState } from 'react'
import SettingsForm, { loadSettings } from './components/Settings'
import { FETCH_INTERVAL } from './config'
import EmbeddedTimeline from './components/EmbeddedTimeline'
import type { Settings } from './types'

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const canShow = useMemo(() => settings.usernames.length > 0, [settings])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setRefreshKey((n) => n + 1), FETCH_INTERVAL)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Tweet Para Deck</h1>
        <div className="text-xs text-gray-500">Auto-refresh every 10 min</div>
      </header>

      <section className="mb-6 rounded-lg border bg-white p-4">
        <SettingsForm value={settings} onChange={setSettings} />
        {canShow ? (
          <div className="mt-2 text-xs text-gray-500">Ready. Save で反映されます。</div>
        ) : (
          <div className="mt-2 text-xs text-red-600">ユーザー名を入力してください。</div>
        )}
      </section>

      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {settings.usernames.map((u, i) => (
            <EmbeddedTimeline
              key={`${u}-${refreshKey}`}
              screenName={u.replace(/^@/, '')}
              tweetLimit={3}
              height={640}
              chrome="noheader nofooter transparent"
              theme="light"
              refreshKey={refreshKey}
              loadDelayMs={i * 600}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
