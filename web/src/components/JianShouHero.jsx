import { useEffect, useRef } from 'react'
import { createJianShouScene } from '@/three/jianshouScene.js'

// 首页轮播第二张：Three.js「坚守」文字场景挂载容器
export default function JianShouHero({ active }) {
  const hostRef = useRef(null)
  const apiRef = useRef(null)
  const activeRef = useRef(!!active)
  activeRef.current = !!active

  useEffect(() => {
    let destroyed = false
    createJianShouScene(hostRef.current)
      .then(api => {
        if (destroyed) {
          api.dispose()
          return
        }
        apiRef.current = api
        api.setActive(activeRef.current)
      })
      .catch(err => {
        console.warn('[jianshou] Three.js 场景初始化失败', err)
      })

    return () => {
      destroyed = true
      if (apiRef.current) {
        apiRef.current.dispose()
        apiRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    apiRef.current?.setActive(!!active)
  }, [active])

  return (
    <div className="js-scene" ref={hostRef}>
      <p className="js-sr">
        坚守：革命先烈用生命坚守红岩信仰，非遗匠人用一生坚守传统技艺。「坚守」是红岩与重庆非遗的共同内核。
      </p>
    </div>
  )
}
