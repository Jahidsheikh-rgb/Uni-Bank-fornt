import { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Field } from '../../components/ui/Field'
import usePrefs from '../../hooks/usePrefs'

const PasswordField = forwardRef(function PasswordField({ label, ...rest }, ref) {
  const { t } = usePrefs()
  const [show, setShow] = useState(false)
  return (
    <Field
      ref={ref}
      label={label}
      type={show ? 'text' : 'password'}
      right={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
          className="flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
        >
          {show ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
        </button>
      }
      {...rest}
    />
  )
})
export default PasswordField
