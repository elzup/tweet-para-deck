import type { Tweet, Settings, Media } from '../types'

const API = 'https://api.twitter.com/2'

async function fetchJson<T>(url: string, bearerToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${bearerToken}` },
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(
      `Twitter API error ${res.status}: ${text || res.statusText}`
    )
  }

  return res.json() as Promise<T>
}

async function getUsersByUsernames(
  usernames: string[],
  bearerToken: string
): Promise<Array<{ id: string; username: string; name: string }>> {
  if (usernames.length === 0) return []
  const uniq = Array.from(
    new Set(usernames.map((u) => u.replace(/^@/, '').trim()).filter(Boolean))
  )
  const url = new URL(`${API}/users/by`)
  url.searchParams.set('usernames', uniq.join(','))
  url.searchParams.set('user.fields', 'id,username,name')
  const data = await fetchJson<{
    data?: Array<{ id: string; username: string; name: string }>
    errors?: unknown
  }>(url.toString(), bearerToken)
  return data.data || []
}

async function getUserTweets(
  userId: string,
  bearerToken: string
): Promise<{ tweets: Tweet[] }> {
  const url = new URL(`${API}/users/${userId}/tweets`)
  url.searchParams.set('max_results', '10')
  url.searchParams.set(
    'tweet.fields',
    'created_at,attachments,entities,author_id'
  )
  url.searchParams.set('expansions', 'attachments.media_keys,author_id')
  url.searchParams.set(
    'media.fields',
    'media_key,preview_image_url,url,width,height,type'
  )

  const data = await fetchJson<{
    data?: Array<{
      id: string
      text: string
      created_at: string
      attachments?: { media_keys?: string[] }
    }>
    includes?: {
      media?: Array<any>
      users?: Array<{ id: string; username: string; name: string }>
    }
  }>(url.toString(), bearerToken)

  const medias = new Map<string, Media>()
  for (const m of data.includes?.media || []) {
    medias.set(m.media_key, {
      key: m.media_key,
      type: m.type,
      url: m.url,
      preview_image_url: m.preview_image_url,
      width: m.width,
      height: m.height,
    })
  }

  const user = (data.includes?.users || []).find((u) => true)
  const username = user?.username || ''
  const name = user?.name

  const tweets: Tweet[] = (data.data || [])
    .map((t) => {
      const mediaKeys = t.attachments?.media_keys || []
      const media = mediaKeys
        .map((k) => medias.get(k))
        .filter(Boolean) as Media[]
      return {
        id: t.id,
        text: t.text,
        author_username: username,
        author_name: name,
        created_at: t.created_at,
        media,
      } satisfies Tweet
    })
    .filter((t) =>
      t.media.some((m) => m.type === 'photo' || m.preview_image_url || m.url)
    )

  return { tweets }
}

export async function fetchLatestTweets(settings: Settings): Promise<Tweet[]> {
  const users = await getUsersByUsernames(
    settings.usernames,
    settings.bearerToken
  )
  const out: Tweet[] = []
  for (const u of users) {
    try {
      const { tweets } = await getUserTweets(u.id, settings.bearerToken)
      // take latest 2
      out.push(...tweets.slice(0, 2))
    } catch (e) {
      console.error('fetch user tweets failed', u.username, e)
    }
  }
  return out
}
