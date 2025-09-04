import React from 'react'
import type { Tweet } from '../types'

export default function TweetCard({ t }: { t: Tweet }) {
  const img = t.media.find((m) => m.type === 'photo' && (m.url || m.preview_image_url))
  const url = img?.url || img?.preview_image_url
  return (
    <article className="overflow-hidden rounded-lg border bg-white shadow-sm">
      {url && (
        <img src={url} alt={t.text.slice(0, 80)} className="aspect-square w-full object-cover" loading="lazy" />
      )}
      <div className="space-y-2 p-3">
        <div className="text-sm text-gray-500">
          <span className="font-medium text-gray-900">@{t.author_username}</span>
          <span className="ml-2">{new Date(t.created_at).toLocaleString()}</span>
        </div>
        <p className="text-sm leading-snug whitespace-pre-wrap">{t.text}</p>
      </div>
    </article>
  )
}

