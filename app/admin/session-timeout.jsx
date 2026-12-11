'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '../../lib/supabase/client'
import { useAdminT } from './admin-i18n'

const TIMEOUT_MS = 5 * 60 * 1000

export function SessionTimeout() {
  const { t } = useAdminT()
  const router = useRouter()
  const timerRef = useRef(null)
  const lastActivityRef = useRef(Date.now())
  const [remaining, setRemaining] = useState(TIMEOUT_MS)

  useEffect(() => {
    const supabase = createClient()
    let loggedOut = false

    const doLogout = async () => {
      if (loggedOut) return
      loggedOut = true
      clearTimeout(timerRef.current)
      await supabase.auth.signOut()
      router.refresh()
      router.push('/admin/login?error=' + encodeURIComponent('Sitzung abgelaufen'))
    }

    const resetTimer = () => {
      lastActivityRef.current = Date.now()
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(doLogout, TIMEOUT_MS)
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current
      const rem = Math.max(0, TIMEOUT_MS - elapsed)
      setRemaining(rem)
      // Fängt Sleep/Hibernate ab: setTimeout pausiert, aber Date.now() zählt weiter
      if (elapsed >= TIMEOUT_MS) doLogout()
    }, 1000)

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach(e => window.addEventListener(e, resetTimer))
    resetTimer()

    return () => {
      clearTimeout(timerRef.current)
      clearInterval(interval)
      events.forEach(e => window.removeEventListener(e, resetTimer))
    }
  }, [router])

  const minutes = Math.floor(remaining / 60000)
  const seconds = Math.floor((remaining % 60000) / 1000)
  const isCountdown = remaining < 30 * 1000
  const isWarning = remaining < 10 * 1000

  return (
    <div style={{
      position: 'fixed',
      bottom: '16px',
      left: '16px',
      fontFamily: 'var(--font-mono)',
      fontSize: '0.75rem',
      userSelect: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
    }}>
      <span style={{ color: isCountdown ? (isWarning ? '#ef4444' : 'var(--bone-300)') : '#22c55e', opacity: 0.8 }}>
        {isCountdown
          ? `${t('dash.session')}: ${minutes}:${seconds.toString().padStart(2, '0')}`
          : t('dash.sessionActive')}
      </span>
    </div>
  )
}
