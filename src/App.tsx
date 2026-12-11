import { useEffect, useRef, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { type CanvasTexture, SRGBColorSpace } from 'three'
import 'html-in-canvas-polyfill'
import './index.css'

type DrawableCanvas = HTMLCanvasElement & {
  requestPaint(): void
}

function IntroPlane({ source }: { source: HTMLCanvasElement }) {
  const { viewport, invalidate } = useThree()
  const width = Math.min(viewport.width * 0.96, viewport.height * 1.8, 8)
  const texture = useRef<CanvasTexture>(null)

  useEffect(() => {
    const canvas = source as DrawableCanvas
    const context = canvas.getContext('2d') as CanvasRenderingContext2D & {
      drawElementImage(element: Element, x: number, y: number): void
    }
    const intro = document.getElementById('intro')!
    function paint() {
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawElementImage(intro, 0, 0)
      if (texture.current) texture.current.needsUpdate = true
      invalidate()
    }
    canvas.addEventListener('paint', paint)
    canvas.requestPaint()
    return () => canvas.removeEventListener('paint', paint)
  }, [source, invalidate])

  return (
    <mesh>
      <planeGeometry args={[width, width * source.height / source.width]} />
      <meshBasicMaterial transparent toneMapped={false}>
        <canvasTexture ref={texture} attach="map" args={[source]} colorSpace={SRGBColorSpace} />
      </meshBasicMaterial>
    </mesh>
  )
}

export default function App() {
  const [source, setSource] = useState<HTMLCanvasElement | null>(null)

  return (
    <main>
      {/* The polyfill recognizes layoutsubtree, newer browsers use content. */}
      <canvas
        ref={setSource}
        className="source"
        width={1600}
        height={600}
        content="drawable"
        {...{ layoutsubtree: '' }}
      >
        <div id="intro" {...{ drawable: '' }}>
          <h1>Hi, I’m Nik<span>.</span></h1>
          <p>I build interactive experiences for the web.</p>
        </div>
      </canvas>
      <Canvas frameloop="demand" camera={{ position: [0, 0, 5], fov: 45 }}>
        <color attach="background" args={["#f8f7f2"]} />
        {source && <IntroPlane source={source} />}
      </Canvas>
    </main>
  )
}
