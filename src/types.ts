export type Settings = {
  bearerToken: string
  usernames: string[]
}

export type Media = {
  key: string
  type: 'photo' | 'video' | 'animated_gif' | string
  url?: string
  preview_image_url?: string
  width?: number
  height?: number
}

export type Tweet = {
  id: string
  text: string
  author_username: string
  author_name?: string
  created_at: string
  media: Media[]
}

