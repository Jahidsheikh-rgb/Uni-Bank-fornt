import { Compass } from 'lucide-react'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import useDocumentTitle from '../hooks/useDocumentTitle'
import usePrefs from '../hooks/usePrefs'

export default function NotFound() {
  const { t } = usePrefs()
  useDocumentTitle('404')
  return (
    <div className="mx-auto max-w-2xl px-4 py-24">
      <EmptyState icon={Compass} title={t('notfound.title')} action={<Button to="/">{t('notfound.home')}</Button>}>
        {t('notfound.text')}
      </EmptyState>
    </div>
  )
}
