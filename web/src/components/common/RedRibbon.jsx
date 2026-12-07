import { useId } from 'react'

export default function RedRibbon({ width = 200 }) {
  const gradId = useId()
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const base = 'M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35'
  const values = [
    base,
    'M0 32 C 80 88, 150 8, 240 52 S 400 84, 470 14 S 570 28, 600 60',
    'M0 74 C 80 8, 150 82, 240 24 S 400 12, 470 68 S 570 78, 600 22',
    base
  ].join(';')
  return (
    <svg className="red-ribbon" width={width} height="26" viewBox="0 0 600 90"
         preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A93226" />
          <stop offset="0.5" stopColor="#8B0000" />
          <stop offset="1" stopColor="#5C0000" />
        </linearGradient>
      </defs>
      {/* 飘动：路径在三个大幅波浪形态间循环变形（SMIL），幅度明显 */}
      <path className="ribbon-path" d={base}
            fill="none" stroke={`url(#${gradId})`} strokeWidth="9" strokeLinecap="round">
        {!reduceMotion && (
          <animate
            attributeName="d"
            dur="2.8s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0;0.33;0.66;1"
            keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
            values={values}
          />
        )}
      </path>
    </svg>
  )
}
