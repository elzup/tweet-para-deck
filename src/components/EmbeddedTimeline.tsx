import React, { useEffect, useRef } from 'react'
import { schedule } from '../lib/embedQueue'

declare global {
  interface Window {
    twttr?: any
  }
}

type Props = {
  screenName: string
  tweetLimit?: number
  height?: number
  theme?: 'light' | 'dark'
  chrome?: string // e.g. 'noheader nofooter transparent'
  refreshKey?: string | number
  loadDelayMs?: number
}

export default function EmbeddedTimeline({
  screenName,
  tweetLimit = 3,
  height = 620,
  theme = 'light',
  chrome = 'noheader nofooter transparent',
  refreshKey,
  loadDelayMs = 0,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!screenName) return

    function ensureWidgets(): Promise<any> {
      if (window.twttr && window.twttr.widgets) return Promise.resolve(window.twttr.widgets)
      return new Promise((resolve, reject) => {
        const id = 'twitter-wjs'
        if (!document.getElementById(id)) {
          const s = document.createElement('script')
          s.id = id
          s.src = 'https://platform.twitter.com/widgets.js'
          s.async = true
          s.onload = () => resolve(window.twttr?.widgets)
          s.onerror = reject
          document.body.appendChild(s)
        } else {
          // wait a tick for existing script to load
          let tries = 0
          const t = setInterval(() => {
            tries++
            if (window.twttr && window.twttr.widgets) {
              clearInterval(t)
              resolve(window.twttr.widgets)
            }
            if (tries > 50) {
              clearInterval(t)
              reject(new Error('Twitter widgets not available'))
            }
          }, 100)
        }
      })
    }

    let cancelled = false
    const timer = setTimeout(() => {
      const cancelQueued = schedule(async () => {
        const widgets = await ensureWidgets()
        if (cancelled) return
        const el = ref.current
        if (!el) return
        el.innerHTML = ''
        try {
          await widgets.createTimeline(
            { sourceType: 'profile', screenName },
            el,
            { tweetLimit, chrome, theme, height }
          )
        } catch {
          // ignore
        }
      })
      ;(window as any).__tpd_cancelQueues ??= []
      ;(window as any).__tpd_cancelQueues.push(cancelQueued)
    }, Math.max(0, loadDelayMs))

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [screenName, tweetLimit, theme, chrome, height, refreshKey, loadDelayMs])

  return (
    <div
      className="overflow-hidden rounded-lg border bg-white shadow-sm"
      style={{ height }}
    >
      <div ref={ref} className="h-full" />
    </div>
  )
}
