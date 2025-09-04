import React, { useEffect, useState } from 'react'
import type { Settings } from '../types'

const STORAGE_KEY = 'tpd:settings'

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { bearerToken: '', usernames: [] }
}

function saveSettings(s: Settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
}

export default function SettingsForm(props: { value: Settings; onChange(v: Settings): void }) {
  const [token, setToken] = useState(props.value.bearerToken)
  const [usernames, setUsernames] = useState(props.value.usernames.join(', '))

  useEffect(() => {
    setToken(props.value.bearerToken)
    setUsernames(props.value.usernames.join(', '))
  }, [props.value])

  const apply = () => {
    const next: Settings = {
      bearerToken: token.trim(),
      usernames: usernames
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }
    saveSettings(next)
    props.onChange(next)
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Twitter API Bearer Token</label>
        <input
          type="password"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm"
          placeholder="AAAAA..."
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium">Usernames (comma-separated)</label>
        <input
          type="text"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm"
          placeholder="twitterdev, elonmusk"
          value={usernames}
          onChange={(e) => setUsernames(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <button className="rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white" onClick={apply}>
          Save
        </button>
        <button
          className="rounded border px-3 py-2 text-sm"
          onClick={() => {
            const s = loadSettings()
            setToken(s.bearerToken)
            setUsernames(s.usernames.join(', '))
          }}
        >
          Reset
        </button>
      </div>
    </div>
  )
}

export { loadSettings }

