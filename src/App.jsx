import React, { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, ScrollControls, useScroll, Plane, ContactShadows, OrbitControls, Text, useTexture, useVideoTexture, Mask, useMask, Html } from '@react-three/drei'
import OSWrapper from './os/OSWrapper'
import { featuredProjects, sideProjects } from './projectsData'
import * as THREE from 'three'

const DESKTOP_WIDTH = 5.6
const DESKTOP_HEIGHT = 3.6
const WINDOW_BAR_HEIGHT = 0.25
const WINDOW_CHROME_HEIGHT = 0.3
const WINDOW_PADDING = 0.14
const WINDOW_SCROLLBAR_WIDTH = 0.18
const DEFAULT_WINDOW_POSITION = { x: 0.5, y: 0 }

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

// Distribución de un teclado ISO Español estándar
// w: ancho multiplicador (por defecto 1)
const SPANISH_LAYOUT = [
  [
    { id: 'º' }, { id: '1' }, { id: '2' }, { id: '3' }, { id: '4' }, { id: '5' }, { id: '6' }, { id: '7' }, { id: '8' }, { id: '9' }, { id: '0' }, { id: "'" }, { id: '¡' }, { id: 'backspace', label: '←', w: 2 }
  ],
  [
    { id: 'tab', label: 'Tab', w: 1.5 }, { id: 'q' }, { id: 'w' }, { id: 'e' }, { id: 'r' }, { id: 't' }, { id: 'y' }, { id: 'u' }, { id: 'i' }, { id: 'o' }, { id: 'p' }, { id: '`' }, { id: '+' }, { id: 'enter', label: 'Enter', w: 1.5 }
  ],
  [
    { id: 'capslock', label: 'Bloq Mayús', w: 1.8 }, { id: 'a' }, { id: 's' }, { id: 'd' }, { id: 'f' }, { id: 'g' }, { id: 'h' }, { id: 'j' }, { id: 'k' }, { id: 'l' }, { id: 'ñ' }, { id: '´' }, { id: 'ç' }, { id: 'enter2', label: '', w: 1.2 }
  ],
  [
    { id: 'shift', label: 'Shift', w: 2.3 }, { id: '<' }, { id: 'z' }, { id: 'x' }, { id: 'c' }, { id: 'v' }, { id: 'b' }, { id: 'n' }, { id: 'm' }, { id: ',' }, { id: '.' }, { id: '-' }, { id: 'shiftright', label: 'Shift', w: 1.7 }
  ],
  [
    { id: 'control', label: 'Ctrl', w: 1.5 }, { id: 'meta', label: 'Cmd', w: 1.2 }, { id: 'alt', label: 'Alt', w: 1.2 }, { id: ' ', label: '', w: 6.2 }, { id: 'altgraph', label: 'AltGr', w: 1.2 }, { id: 'arrowleft', label: '◀', w: 1 }, { id: 'arrowdown', label: '▼', w: 1 }, { id: 'arrowright', label: '▶', w: 1 }
  ]
]

function Keycap({ config, position, isPressed }) {
  const width = (config.w || 1) * 0.35
  const height = 0.35
  
  // Si está presionada, baja un poco en el eje Y y se pone más oscura
  const yOffset = isPressed ? 0.01 : 0.03
  const keyColor = isPressed ? '#222' : '#111'
  const displayLabel = config.label !== undefined ? config.label : config.id.toUpperCase()

  return (
    <group position={[position.x, yOffset, position.z]}>
      {/* Base de la tecla */}
      <mesh>
        <boxGeometry args={[width - 0.04, 0.02, height - 0.04]} />
        <meshStandardMaterial color={keyColor} roughness={0.7} />
      </mesh>
      {/* Letra/Símbolo */}
      <Text
        position={[-(width/2) + 0.06, 0.011, -(height/2) + 0.06]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.08}
        color="#fff"
        anchorX="left"
        anchorY="top"
      >
        {displayLabel}
      </Text>
    </group>
  )
}

function ReactiveKeyboard() {
  const [pressedKeys, setPressedKeys] = useState({})

  useEffect(() => {
    const handleKeyDown = (e) => {
      setPressedKeys((prev) => ({ ...prev, [e.key.toLowerCase()]: true }))
    }
    const handleKeyUp = (e) => {
      setPressedKeys((prev) => ({ ...prev, [e.key.toLowerCase()]: false }))
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Configuraciones de espaciado
  const startX = -2.55 // Ajuste para que empiece a la izquierda del hueco
  const startZ = -0.9  // Ajuste para que empiece al fondo del hueco
  const keySpacing = 0.35

  return (
    <group position={[0, 0, 0]}>
      {SPANISH_LAYOUT.map((row, rowIndex) => {
        let currentX = startX
        return row.map((keyConfig, colIndex) => {
          const isPressed = pressedKeys[keyConfig.id.toLowerCase()] || false
          const keyWidth = (keyConfig.w || 1) * keySpacing
          
          // Calculamos el centro de esta tecla en base a donde terminó la anterior
          const posX = currentX + (keyWidth / 2)
          const posZ = startZ + (rowIndex * keySpacing)

          // Preparamos currentX para la siguiente tecla
          currentX += keyWidth

          return (
            <Keycap 
              key={`${rowIndex}-${colIndex}`} 
              config={keyConfig} 
              position={{ x: posX, z: posZ }} 
              isPressed={isPressed} 
            />
          )
        })
      })}
    </group>
  )
}

// --- COMPONENTES PARA LA PANTALLA RETRO WINDOWS 95 ---

function Win95FolderIcon({ name, position, active, onOpen }) {
  const [hovered, setHovered] = useState(false)
  
  // Paleta de colores Windows 95
  const folderColor = hovered ? "#444" : "#2A2A2A"
  const borderColor = hovered ? "#666" : "#111"
  const textColor = "#FFFFFF"

  return (
    <group 
      position={position} 
      onPointerOver={(e) => { e.stopPropagation(); active && setHovered(true) }} 
      onPointerOut={() => setHovered(false)}
      onClick={(e) => { e.stopPropagation(); active && onOpen(name) }}
    >
      {/* 1. La "Sombra" negra del icono */}
      <Plane args={[0.33, 0.28]} position={[0.01, -0.01, -0.001]}>
        <meshBasicMaterial color="#000000" transparent opacity={active ? 1 : 0} />
      </Plane>
      
      {/* 2. Cuerpo */}
      <mesh>
        <planeGeometry args={[0.33, 0.28]} />
        <meshStandardMaterial color={borderColor} transparent opacity={active ? 1 : 0} roughness={0.6} />
      </mesh>
      <mesh position={[0,0,0.001]}>
        <planeGeometry args={[0.31, 0.26]} />
        <meshStandardMaterial color={folderColor} transparent opacity={active ? 1 : 0} roughness={0.4} metalness={0.2} />
      </mesh>
      
      {/* 3. Pestaña */}
      <mesh position={[-0.105, 0.165, 0]}>
        <planeGeometry args={[0.12, 0.06]} />
        <meshStandardMaterial color={borderColor} transparent opacity={active ? 1 : 0} roughness={0.6} />
      </mesh>
      <mesh position={[-0.105, 0.165, 0.001]}>
        <planeGeometry args={[0.1, 0.04]} />
        <meshStandardMaterial color={folderColor} transparent opacity={active ? 1 : 0} roughness={0.4} metalness={0.2} />
      </mesh>
      
      {/* 4. Texto */}
      <Text
        position={[0, -0.23, 0.002]}
        fontSize={0.07}
        color={textColor}
        anchorX="center"
        anchorY="top"
        fillOpacity={active ? 1 : 0}
      >
        {name}
      </Text>
    </group>
  )
}

function Win95Window({
  title,
  onClose,
  children,
  isMaximized,
  onMaximize,
  onTitleDown,
  onTitleUp,
  windowPosition,
  contentHeight = 0,
}) {
  const [scrollOffset, setScrollOffset] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const viewHeight = isMaximized ? 3.0 : 1.8
  const viewWidth = isMaximized ? 5.6 : 3.2
  const viewportHeight = viewHeight - 0.22
  const viewportWidth = viewWidth - (WINDOW_PADDING * 2) - WINDOW_SCROLLBAR_WIDTH
  const scrollLimit = Math.max(contentHeight - viewportHeight, 0)
  const canScroll = scrollLimit > 0
  const stencilConfig = useMask(1)

  useEffect(() => {
    setScrollOffset(0)
  }, [title, isMaximized, contentHeight])

  const isHoveredRef = useRef(false)

  useEffect(() => {
    const handleNativeWheel = (e) => {
      if (isHoveredRef.current) {
        // Bloqueamos el scroll global SIEMPRE que estemos sobre la ventana
        e.preventDefault()
        e.stopPropagation()
        
        if (canScroll) {
          setScrollOffset(prev => {
            // Scroll natural: al mover la rueda hacia abajo (deltaY > 0), 
            // el offset debe aumentar para subir el contenido.
            const next = prev + (e.deltaY * 0.005)
            return clamp(next, 0, scrollLimit)
          })
        }
      }
    }

    // Usamos capture: true para intentar atraparlo antes que ScrollControls
    window.addEventListener('wheel', handleNativeWheel, { passive: false, capture: true })
    return () => {
      window.removeEventListener('wheel', handleNativeWheel, { capture: true })
    }
  }, [canScroll, scrollLimit])

  const finalPosition = isMaximized ? [0, 0, 0.01] : [windowPosition.x, windowPosition.y, 0.01]
  const scrollTrackHeight = viewportHeight
  const scrollThumbHeight = canScroll
    ? Math.max(0.32, (viewportHeight / contentHeight) * viewportHeight)
    : viewportHeight
  const scrollProgress = canScroll ? scrollOffset / scrollLimit : 0
  const scrollThumbY = canScroll
    ? (scrollTrackHeight / 2) - (scrollThumbHeight / 2) - (scrollProgress * (scrollTrackHeight - scrollThumbHeight))
    : 0
  const contentTop = viewportHeight / 2

  return (
    <group 
      position={finalPosition} 
      onPointerEnter={(e) => { e.stopPropagation(); isHoveredRef.current = true; setIsHovered(true) }}
      onPointerLeave={(e) => { e.stopPropagation(); isHoveredRef.current = false; setIsHovered(false); onTitleUp?.() }}
    >
      {!isMaximized && (
        <Plane args={[viewWidth, viewHeight + 0.3]} position={[0.05, -0.05, -0.001]}>
          <meshBasicMaterial color="#000000" transparent opacity={0.3} />
        </Plane>
      )}

      {/* Cuerpo de la ventana */}
      <mesh>
        <planeGeometry args={[viewWidth, viewHeight + 0.3]} />
        <meshStandardMaterial color="#2A2A2A" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Bordes (Efecto Dark Mode) */}
      <Plane args={[viewWidth, 0.02]} position={[0, (viewHeight + 0.3)/2, 0.001]}><meshStandardMaterial color="#444444" /></Plane>
      <Plane args={[0.02, viewHeight + 0.3]} position={[-viewWidth/2, 0, 0.001]}><meshStandardMaterial color="#444444" /></Plane>
      <Plane args={[viewWidth, 0.02]} position={[0, -(viewHeight + 0.3)/2, 0.001]}><meshStandardMaterial color="#111111" /></Plane>
      <Plane args={[0.02, viewHeight + 0.3]} position={[viewWidth/2, 0, 0.001]}><meshStandardMaterial color="#111111" /></Plane>

      <group 
        position={[0, (viewHeight + 0.3)/2 - 0.15, 0.002]}
        onPointerDown={(e) => {
          if (!isMaximized && onTitleDown) {
            e.stopPropagation()
            onTitleDown(e, { width: viewWidth, height: viewHeight + WINDOW_CHROME_HEIGHT })
          }
        }}
        onPointerUp={(e) => {
          e.stopPropagation()
          onTitleUp?.(e)
        }}
        onPointerOver={(e) => { 
          e.stopPropagation()
          setIsHovered(true)
          if (!isMaximized) document.body.style.cursor = 'grab'
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'auto'
        }}
      >
        <mesh>
          <planeGeometry args={[viewWidth - 0.1, 0.25]} />
          <meshStandardMaterial color="#111111" roughness={0.3} metalness={0.5} {...stencilConfig} />
        </mesh>
        <Text
          position={[-viewWidth/2 + 0.1, 0, 0.001]}
          fontSize={0.12}
          color="#FFFFFF"
          anchorX="left"
        >
          {title}
        </Text>
        
        {/* Botones de control */}
        <group position={[viewWidth/2 - 0.5, 0, 0.001]}>
          {/* Botón Maximizar */}
          <group position={[-0.25, 0, 0]} onClick={(e) => { e.stopPropagation(); onMaximize() }}>
            <mesh>
              <planeGeometry args={[0.18, 0.18]} />
              <meshStandardMaterial color="#444" />
            </mesh>
            <mesh position={[0,0,0.001]}>
               <ringGeometry args={[0.06, 0.07, 4]} rotation={[0,0,Math.PI/4]} />
               <meshStandardMaterial color="#fff" />
            </mesh>
          </group>

          {/* Botón Cerrar */}
          <group position={[0, 0, 0]} onClick={(e) => { e.stopPropagation(); onClose() }}>
            <mesh>
              <planeGeometry args={[0.18, 0.18]} />
              <meshStandardMaterial color="#444" />
            </mesh>
            <Text fontSize={0.12} color="#fff" position={[0,0,0.001]}>X</Text>
          </group>
        </group>
      </group>

      <group position={[0, -0.08, 0.002]}>
        <Mask id={1} position={[0, 0, 0]}>
          <planeGeometry args={[viewWidth - 0.12, viewportHeight]} />
        </Mask>

        <mesh position={[0, 0, -0.001]}>
          <planeGeometry args={[viewWidth - 0.08, viewportHeight + 0.04]} />
          <meshStandardMaterial color="#111111" />
        </mesh>

        <group position={[viewWidth / 2 - 0.12, 0, 0]}>
          <Plane args={[0.14, scrollTrackHeight]}>
            <meshBasicMaterial color="#808080" opacity={0.25} transparent />
          </Plane>
          <Plane args={[0.11, scrollThumbHeight]} position={[0, scrollThumbY, 0.001]}>
            <meshStandardMaterial color="#444" />
          </Plane>
        </group>

        <group position={[-viewWidth / 2 + WINDOW_PADDING, contentTop + scrollOffset, 0]}>
          {React.Children.map(children, child =>
            React.isValidElement(child)
              ? React.cloneElement(child, {
                  viewWidth,
                  viewHeight,
                  contentWidth: viewportWidth,
                  viewportHeight,
                  stencilConfig
                })
              : child
          )}
        </group>
      </group>
    </group>
  )
}

function Win95Link({ text, onClick, position, fontSize = 0.08, stencilConfig = {} }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Text
      position={position}
      fontSize={fontSize}
      color={hovered ? "#00FFFF" : "#FFFFFF"} // Cyan link sobre fondo oscuro
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false); document.body.style.cursor = 'auto' }}
      onClick={(e) => { e.stopPropagation(); onClick() }}
      anchorX="left"
    >
      {text}
      <meshBasicMaterial {...stencilConfig} />
    </Text>
  )
}

function ImageMedia({ src, width, height, stencilConfig }) {
  const texture = useTexture(src)

  return (
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} {...stencilConfig} />
    </mesh>
  )
}

function VideoMedia({ src, width, height, stencilConfig }) {
  const texture = useVideoTexture(src)

  return (
    <mesh position={[0, 0, 0]}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} {...stencilConfig} />
    </mesh>
  )
}

function ProjectMedia({ src, type, width = 2.4, height = 1.35, stencilConfig }) {
  if (type === 'video') {
    return <VideoMedia src={src} width={width} height={height} stencilConfig={stencilConfig} />
  }

  return <ImageMedia src={src} width={width} height={height} stencilConfig={stencilConfig} />
}

function DefaultWindowContent({ windowName, stencilConfig = {} }) {
  return (
    <group>
      <Text fontSize={0.1} color="#fff" position={[0, 0.5, 0]} anchorX="left" anchorY="top">
        {windowName === "Stack" && "React, Three.js, Node, PostgreSQL, LangChain..."}
        {windowName === "Contacto" && "nicot@windows95.com"}
        <meshBasicMaterial {...stencilConfig} />
      </Text>
      <mesh position={[0, -0.2, 0]}>
        <planeGeometry args={[2.8, 1.2]} />
        <meshStandardMaterial color="#1A1A1A" {...stencilConfig} />
      </mesh>
      <Text fontSize={0.08} color="#888" position={[0, -0.2, 0.001]}>
        [ Contenido de {windowName} ]
        <meshBasicMaterial {...stencilConfig} />
      </Text>
    </group>
  )
}

// Componente para la pantalla del Macbook que renderiza el SO clonado
function Win95DesktopNew() {
  const scroll = useScroll()
  const [isActive, setIsActive] = useState(true)
  
  useFrame(() => {
    // El OS ahora está siempre activo por defecto
  })

  return (
    <Html
      transform
      position={[0, 0, 0.055]}
      rotation={[0, 0, 0]}
      scale={0.0055}
      zIndexRange={[100, 0]}
      style={{
        width: '1024px',
        height: '650px',
        display: 'block',
        overflow: 'hidden',
        pointerEvents: 'auto'
      }}
    >
      <OSWrapper />
    </Html>
  )
}

function ProjectsListView({ contentWidth = 2.6, onSelect, stencilConfig }) {
  return (
    <group position={[0, 0, 0]}>
      <Text fontSize={0.12} color="#fff" anchorX="left" anchorY="top" position={[0, 0, 0]}>
        PROYECTOS PRINCIPALES
        <meshBasicMaterial {...stencilConfig} />
      </Text>
      {featuredProjects.map((p, i) => (
        <Win95Link key={i} text={`0${i+1}. ${p.title}`} position={[0.08, -0.28 - (i * 0.18), 0]} fontSize={0.09} onClick={() => onSelect(p)} stencilConfig={stencilConfig} />
      ))}
      <Text fontSize={0.1} color="#aaa" anchorX="left" anchorY="top" position={[0, -1.35, 0]}>
        OTROS ENLACES
        <meshBasicMaterial {...stencilConfig} />
      </Text>
      {sideProjects.map((p, i) => (
        <Win95Link key={i} text={`> ${p.title}`} position={[0.08, -1.58 - (i * 0.15), 0]} fontSize={0.07} onClick={() => onSelect(p)} stencilConfig={stencilConfig} />
      ))}
    </group>
  )
}

function ProjectDetailView({ project, contentWidth = 2.6, onBack, stencilConfig }) {
  const mediaWidth = Math.min(contentWidth, 4)
  const mediaHeight = mediaWidth * 0.5625
  
  return (
    <group position={[0, 0, 0]}>
      <Win95Link text="< Volver" position={[0, 0, 0]} fontSize={0.07} onClick={onBack} stencilConfig={stencilConfig} />
      
      <Text fontSize={0.16} color="#fff" position={[0, -0.25, 0]} anchorX="left" anchorY="top" maxWidth={contentWidth} fontWeight="bold">
        {project.title}
        <meshBasicMaterial {...stencilConfig} />
      </Text>
      
      <Text fontSize={0.08} color="#aaa" position={[0, -0.65, 0]} anchorX="left" anchorY="top" maxWidth={contentWidth} lineHeight={1.4}>
        {project.description}
        <meshBasicMaterial {...stencilConfig} />
      </Text>

      <group position={[contentWidth / 2, -2.0, 0]}>
        <ProjectMedia 
          src={project.previewVideo || project.desktopImg} 
          type={project.previewVideo ? 'video' : 'image'} 
          width={mediaWidth}
          stencilConfig={stencilConfig}
        />
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[mediaWidth + 0.15, mediaHeight + 0.15]} />
          <meshBasicMaterial color="#000" {...stencilConfig} />
        </mesh>
      </group>

      <group position={[0, -3.2, 0]}>
        <Text fontSize={0.08} color="#fff" anchorX="left" anchorY="top" maxWidth={contentWidth}>
          PROBLEMA: {project.problemSolved || "N/A"}
          <meshBasicMaterial {...stencilConfig} />
        </Text>
        
        <Text fontSize={0.08} color="#00FFFF" position={[0, -0.45, 0]} anchorX="left" anchorY="top" maxWidth={contentWidth}>
          TAGS: {project.tags.join(" | ")}
          <meshBasicMaterial {...stencilConfig} />
        </Text>

        <mesh position={[0, -0.6, 0]}>
          <planeGeometry args={[0.1, 0.1]} />
          <meshBasicMaterial transparent opacity={0} {...stencilConfig} />
        </mesh>
      </group>
    </group>
  )
}

function StylizedMacbook({ lidRef, ...props }) {
  const scroll = useScroll()
  const hingeRef = useRef()
  const groupRef = useRef()

  const premiumMetal = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#a0a4a8',
    metalness: 0.9,
    roughness: 0.2,
  }), [])

  const blackPlastic = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#111',
    metalness: 0.5,
    roughness: 0.8,
  }), [])

  const keyboardMetal = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#8a8d91',
    metalness: 0.8,
    roughness: 0.4,
  }), [])

  useFrame((state, delta) => {
    const offset = scroll.offset
    
    // Cambiamos el ángulo inicial para que no esté totalmente cerrado al inicio
    // y se abra mucho más rápido con el scroll
    const closedAngle = Math.PI / 2.5 
    const openAngle = -0.1
    const targetAngle = THREE.MathUtils.lerp(closedAngle, openAngle, Math.min(offset * 5, 1))
    
    hingeRef.current.rotation.x = THREE.MathUtils.lerp(hingeRef.current.rotation.x, targetAngle, 0.1)
  })

  return (
    <group ref={groupRef} {...props}>
      {/* MacBook Base */}
      <mesh position={[0, 0.1, 0]} material={premiumMetal}>
        <boxGeometry args={[6, 0.2, 4]} />
      </mesh>
      
      {/* Keyboard indent */}
      <mesh position={[0, 0.201, -0.5]} material={keyboardMetal}>
        <boxGeometry args={[5.5, 0.01, 2.5]} />
      </mesh>
      
      {/* Teclado Reactivo */}
      <group position={[0, 0.201, -0.15]}>
         <ReactiveKeyboard />
      </group>

      {/* Trackpad */}
      <mesh position={[0, 0.201, 1.2]} material={keyboardMetal}>
        <boxGeometry args={[2, 0.01, 1.2]} />
      </mesh>

      {/* Hinge Group (placed at the back edge of the base) */}
      <group ref={hingeRef} position={[0, 0.2, -2]}>
        <mesh ref={lidRef} position={[0, 2, 0]} material={premiumMetal}>
          <boxGeometry args={[6, 4, 0.1]} />
          
          {/* Screen bezel */}
          <mesh position={[0, 0, 0.051]} material={blackPlastic}>
            <boxGeometry args={[5.8, 3.8, 0.01]} />
          </mesh>

          {/* Win95 OS Screen */}
          <Win95DesktopNew />

          {/* Apple logo placeholder on the back */}
          <mesh position={[0, 0, -0.051]} material={new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: 0.5 })}>
            <circleGeometry args={[0.3, 32]} />
          </mesh>
        </mesh>
      </group>
    </group>
  )
}

function Scene() {
  const lidRef = useRef()
  return (
    <>
      <color attach="background" args={['#050505']} />
      <OrbitControls enableZoom={false} enableRotate={false} /> 
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />
      <directionalLight position={[-10, 20, -10]} intensity={0.5} />
      
      <ScrollControls pages={5} damping={0.1}>
        <StylizedMacbook lidRef={lidRef} />
      </ScrollControls>

      <ContactShadows position={[0, -1.2, 0]} opacity={0.7} scale={20} blur={2} far={4} />
      <Environment preset="city" />
    </>
  )
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 1, 8], fov: 45 }} gl={{ stencil: true }}>
      <Scene />
    </Canvas>
  )
}
