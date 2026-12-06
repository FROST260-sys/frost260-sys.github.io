import { scoreTone } from '../lib/scoring'

export function ScoreDial({ score, size = 190, label = 'AI task exposure' }: { score: number; size?: number; label?: string }) {
  const value = Math.max(0, Math.min(100, score))
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  const color = scoreTone(value) === 'lime' ? '#D8FF6A' : scoreTone(value) === 'sky' ? '#8ECAE6' : scoreTone(value) === 'coral' ? '#FF6B5A' : '#FF4D4D'
  return (
    <div className="score-dial" style={{ width: size, height: size }} role="img" aria-label={label + ': ' + value + ' out of 100'}>
      <svg viewBox="0 0 140 140" className="score-dial-svg">
        <circle cx="70" cy="70" r={radius} className="score-dial-track" />
        <circle cx="70" cy="70" r={radius} className="score-dial-value" stroke={color} strokeDasharray={circumference} strokeDashoffset={offset} />
      </svg>
      <div className="score-dial-center">
        <strong style={{ color }}>{value}</strong>
        <span>/100</span>
      </div>
    </div>
  )
}
