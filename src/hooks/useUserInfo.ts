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
    fetch('/oauth2/userinfo')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setUser({
            name: data.preferredUsername || data.name || data.email || 'User',
            email: data.email || '',
            picture: data.picture,
          })
        }
      })
      .catch(() => { /* fallback to default */ })
  }, [])

  return user
}
