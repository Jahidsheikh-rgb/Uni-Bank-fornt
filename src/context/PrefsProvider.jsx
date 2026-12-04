import { useCallback, useEffect, useMemo, useState } from 'react'
import { messages } from '../i18n/strings'
import { PrefsContext } from './PrefsContext'

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode — preference just won't persist */
  }
}
const systemDark = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches

export default function PrefsProvider({ children }) {
  // themePref: 'light' | 'dark' | 'system'   →   theme: what is actually applied
  const [themePref, setThemePref] = useState(() => {
    const v = read('vb:theme', '')
    return v === 'light' || v === 'dark' ? v : 'system'
  })
  const [systemIsDark, setSystemIsDark] = useState(systemDark)
  const [lang, setLang] = useState(() => (read('vb:lang', 'en') === 'bn' ? 'bn' : 'en'))
  const [motion, setMotion] = useState(() => (read('vb:motion', 'auto') === 'off' ? 'off' : 'auto'))

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSystemIsDark(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const theme = themePref === 'system' ? (systemIsDark ? 'dark' : 'light') : themePref

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    write('vb:theme', themePref)
  }, [theme, themePref])

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    write('vb:lang', lang)
  }, [lang])

  useEffect(() => {
    if (motion === 'off') document.documentElement.setAttribute('data-motion', 'off')
    else document.documentElement.removeAttribute('data-motion')
    write('vb:motion', motion)
  }, [motion])

  const toggleTheme = useCallback(() => setThemePref(theme === 'dark' ? 'light' : 'dark'), [theme])
  const toggleLang = useCallback(() => setLang((l) => (l === 'bn' ? 'en' : 'bn')), [])

  const t = useCallback(
    (key, vars) => {
      let s = messages[lang]?.[key] ?? messages.en[key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [lang],
  )

  const value = useMemo(
    () => ({ theme, themePref, setThemePref, toggleTheme, lang, setLang, toggleLang, motion, setMotion, t }),
    [theme, themePref, toggleTheme, lang, toggleLang, motion, t],
  )
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}
