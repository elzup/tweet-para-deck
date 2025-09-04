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
  const [usernames, setUsernames] = useState(props.value.usernames.join(', '))

  useEffect(() => {
    setUsernames(props.value.usernames.join(', '))
  }, [props.value])

  const apply = () => {
    const next: Settings = {
      bearerToken: props.value.bearerToken || '', // 互換のため保持
      usernames: usernames
        .split(',')
        .map((s) => s.trim().replace(/^@/, ''))
        .filter(Boolean),
    }
    saveSettings(next)
    props.onChange(next)
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Usernames (comma-separated)</label>
        <input
          type="text"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm"
          placeholder="twitterdev, nasa"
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
