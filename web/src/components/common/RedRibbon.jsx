import { useId } from 'react'

export default function RedRibbon({ width = 200, windy = false }) {
  const gradId = useId()
  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const BASE = 'M0 60 C 80 15, 150 85, 240 45 S 400 10, 470 50 S 570 55, 600 35'
  // 常态波浪
  const CALM = [
    BASE,
    'M0 32 C 80 88, 150 8, 240 52 S 400 84, 470 14 S 570 28, 600 60',
    'M0 74 C 80 8, 150 82, 240 24 S 400 12, 470 68 S 570 78, 600 22',
    BASE
  ]
  // 风吹模式：更大摆幅的急速抖动
  const WINDY = [
    BASE,
    'M0 24 C 80 96, 150 2, 240 58 S 400 92, 470 6 S 570 16, 600 70',
    'M0 82 C 80 2, 150 92, 240 16 S 400 4, 470 78 S 570 86, 600 10',
    'M0 44 C 80 90, 150 6, 240 54 S 400 86, 470 10 S 570 24, 600 64',
    BASE
  ]

  return (
    <svg className={'red-ribbon' + (windy ? ' windy' : '')} width={width} height="26"
         viewBox="0 0 600 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A93226" />
          <stop offset="0.5" stopColor="#8B0000" />
          <stop offset="1" stopColor="#5C0000" />
        </linearGradient>
      </defs>
      {/* 飘动：常态缓波；悬停（windy）时切换为风吹式大幅急速抖动 */}
      <path className="ribbon-path" d={BASE}
            fill="none" stroke={`url(#${gradId})`} strokeWidth="9" strokeLinecap="round">
        {!reduceMotion && (
          <animate
            attributeName="d"
            dur={windy ? '1.1s' : '2.8s'}
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes={windy
              ? '0;0.25;0.5;0.75;1'
              : '0;0.33;0.66;1'}
            keySplines={windy
              ? '0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1'
              : '0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1'}
            values={(windy ? WINDY : CALM).join(';')}
          />
        )}
      </path>
    </svg>
  )
}
