import { Smartphone } from 'lucide-react'
import { useWakeLock } from '../model/useWakeLock'
import './WakeLockToggle.css'

export function WakeLockToggle() {
  const { enabled, failed, supported, toggle } = useWakeLock()
  const description = !supported
    ? 'Недоступно в этом браузере'
    : failed
      ? 'Не удалось включить'
      : enabled
        ? 'Экран останется включённым'
        : 'На время приготовления'

  return (
    <label
      className={`wake-lock-toggle${enabled ? ' is-active' : ''}${!supported ? ' is-disabled' : ''}`}
    >
      <Smartphone size={19} />
      <span className="wake-lock-toggle__copy">
        <strong>Не отключать экран</strong>
        <small>{description}</small>
      </span>
      <input
        className="wake-lock-toggle__input"
        type="checkbox"
        role="switch"
        checked={enabled}
        disabled={!supported}
        onChange={() => void toggle()}
      />
      <span className="wake-lock-toggle__track" aria-hidden="true">
        <span />
      </span>
    </label>
  )
}
