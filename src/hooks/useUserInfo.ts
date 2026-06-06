import { useEffect, useState } from 'react'

interface UserInfo {
  name: string
  email: string
  picture?: string
}

const FALLBACK_USER: UserInfo = {
  name: 'User',
  email: '',
}

export const useUserInfo = () => {
  const [user, setUser] = useState<UserInfo>(FALLBACK_USER)

  useEffect(() => {
    fetch('/api/userinfo')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return

        if (data.accessToken) {
          // Call Google's userinfo endpoint with the access token
          return fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${data.accessToken}` },
          })
            .then((res) => (res.ok ? res.json() : null))
            .then((profile) => {
              if (profile) {
                setUser({
                  name: profile.name || data.email || 'User',
                  email: profile.email || data.email || '',
                  picture: profile.picture || undefined,
                })
              } else {
                setUser({ name: data.email || 'User', email: data.email || '', picture: undefined })
              }
            })
        }

        setUser({ name: data.email || 'User', email: data.email || '', picture: undefined })
      })
      .catch(() => { /* fallback to default */ })
  }, [])

  return user
}
