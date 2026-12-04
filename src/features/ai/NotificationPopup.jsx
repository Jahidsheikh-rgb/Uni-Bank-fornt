import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, MessageSquareWarning } from 'lucide-react'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { api } from '../../lib/api'
import { formatDate } from '../../lib/format'
import useAuth from '../../hooks/useAuth'
import usePrefs from '../../hooks/usePrefs'

/** Home-page pop-up: tells a student why a paper was rejected (and how long they have to fix it). */
export default function NotificationPopup() {
  const { t, lang } = usePrefs()
  const { user, me, needsOtp, needsPwdChange, getToken } = useAuth()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const uid = user?.uid
  const ready = !!uid && !!me && !needsOtp && !needsPwdChange

  useEffect(() => {
    if (!ready) return undefined
    const ctrl = new AbortController()
    ;(async () => {
      try {
        const res = await api('/me/notifications', { token: await getToken(), signal: ctrl.signal })
        if (res.data.length) {
          setItems(res.data)
          setOpen(true)
        }
      } catch {
        /* a failed notification fetch must never get in the way of the home page */
      }
    })()
    return () => ctrl.abort()
  }, [ready, uid, getToken])

  const close = async () => {
    setOpen(false)
    try {
      await api('/me/notifications/read', { method: 'POST', token: await getToken() })
    } catch {
      /* will simply show again next time */
    }
  }

  if (!items.length) return null
  return (
    <Modal
      open={open}
      onClose={close}
      title={t('notif.title')}
      footer={
        <>
          <Button variant="ghost" onClick={close}>{t('notif.dismiss')}</Button>
          {items.some((n) => n.type === 'rejected') && <Button to="/my-uploads" onClick={close}>{t('notif.fix')}</Button>}
        </>
      }
    >
      <ul className="space-y-4">
        {items.map((n) => (
          <li key={n.id} className="rounded-2xl border border-line p-4">
            <p className="flex items-start gap-2 font-semibold"><MessageSquareWarning className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />{n.title}</p>
            <p className="mt-2 whitespace-pre-line rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{n.message}</p>
            <p className="mt-2 text-xs text-muted">{n.by ? t('notif.by', { name: n.by }) : ''}</p>
            {n.deleteAt && (
              <p className="mt-2 flex items-start gap-1.5 text-sm text-warn"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{t('notif.deadline', { d: formatDate(n.deleteAt, lang) })}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">{t('notif.help')} <Link to="/about" onClick={close} className="font-semibold text-brand-strong underline underline-offset-2">{t('nav.about')}</Link></p>
    </Modal>
  )
}
