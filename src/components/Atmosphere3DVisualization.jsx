import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Sphere, MeshDistortMaterial, Stars, Cloud } from '@react-three/drei'
import * as THREE from 'three'

// Animated Earth-like sphere representing atmosphere
function AtmosphereSphere({ temperature, humidity, cloudCover }) {
  const meshRef = useRef()
  
  // Color based on temperature
  const getAtmosphereColor = () => {
    if (temperature > 30) return '#ff6b35' // Hot - orange/red
    if (temperature > 20) return '#4ecdc4' // Moderate - cyan
    if (temperature > 10) return '#95e1d3' // Cool - light cyan
    return '#a8dadc' // Cold - light blue
  }

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1
    }
  })

  return (
    <Sphere ref={meshRef} args={[2, 64, 64]} position={[0, 0, 0]}>
      <MeshDistortMaterial
        color={getAtmosphereColor()}
        attach="material"
        distort={0.3 + (humidity / 200)}
        speed={2}
        roughness={0.2}
        metalness={0.8}
      />
    </Sphere>
  )
}

// Cloud layer particles
function CloudLayer({ cloudCover, windSpeed }) {
  const cloudsRef = useRef()
  const cloudCount = Math.floor((cloudCover / 100) * 50)

  const cloudPositions = useMemo(() => {
    const positions = []
    for (let i = 0; i < cloudCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const radius = 2.5 + Math.random() * 0.5
      
      positions.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta),
        z: radius * Math.cos(phi),
        scale: 0.1 + Math.random() * 0.2
      })
    }
    return positions
  }, [cloudCount])

  useFrame((state) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += windSpeed * 0.0001
    }
  })

  return (
    <group ref={cloudsRef}>
      {cloudPositions.map((pos, i) => (
        <mesh key={i} position={[pos.x, pos.y, pos.z]}>
          <sphereGeometry args={[pos.scale, 8, 8]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.6}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  )
}

// Precipitation particles
function PrecipitationParticles({ precipitation, temperature }) {
  const particlesRef = useRef()
  const particleCount = Math.floor(precipitation * 100)

  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10
      positions[i * 3 + 1] = Math.random() * 10 - 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10
    }
    return positions
  }, [particleCount])

  useFrame(() => {
    if (particlesRef.current && particlesRef.current.geometry.attributes.position) {
      const positions = particlesRef.current.geometry.attributes.position.array
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] -= 0.05
        if (positions[i * 3 + 1] < -5) {
          positions[i * 3 + 1] = 5
        }
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  if (particleCount === 0) return null

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={temperature < 0 ? 0.1 : 0.05}
        color={temperature < 0 ? '#ffffff' : '#4a90e2'}
        transparent
        opacity={0.8}
      />
    </points>
  )
}

// Wind flow visualization
function WindFlow({ windSpeed, windDirection }) {
  const linesRef = useRef()
  
  const linePositions = useMemo(() => {
    const positions = []
    const lineCount = Math.floor(windSpeed / 2)
    
    for (let i = 0; i < lineCount; i++) {
      const angle = (windDirection + i * 20) * (Math.PI / 180)
      const radius = 3
      const startX = Math.cos(angle) * radius
      const startZ = Math.sin(angle) * radius
      
      positions.push(
        new THREE.Vector3(startX, 0, startZ),
        new THREE.Vector3(startX * 0.5, 0, startZ * 0.5)
      )
    }
    return positions
  }, [windSpeed, windDirection])

  useFrame((state) => {
    if (linesRef.current) {
      linesRef.current.rotation.y = (windDirection * Math.PI / 180) + state.clock.elapsedTime * 0.5
    }
  })

  if (linePositions.length === 0) return null

  return (
    <group ref={linesRef}>
      {linePositions.map((_, i) => {
        if (i % 2 === 0 && linePositions[i + 1]) {
          return (
            <line key={i}>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  count={2}
                  array={new Float32Array([
                    linePositions[i].x, linePositions[i].y, linePositions[i].z,
                    linePositions[i + 1].x, linePositions[i + 1].y, linePositions[i + 1].z
                  ])}
                  itemSize={3}
                />
              </bufferGeometry>
              <lineBasicMaterial color="#06b6d4" linewidth={2} transparent opacity={0.6} />
            </line>
          )
        }
        return null
      })}
    </group>
  )
}

// Main 3D Scene Component
export default function Atmosphere3DVisualization({ weatherData }) {
  if (!weatherData) return null

  const { current } = weatherData
  const temperature = current.temperature_2m
  const humidity = current.relative_humidity_2m
  const cloudCover = current.cloud_cover
  const precipitation = current.precipitation
  const windSpeed = current.wind_speed_10m
  const windDirection = current.wind_direction_10m

  return (
    <div className="w-full h-[500px] rounded-xl overflow-hidden bg-gradient-to-b from-slate-900 via-purple-900 to-slate-900">
      <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4a90e2" />

        {/* Stars background */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* Main atmosphere sphere */}
        <AtmosphereSphere temperature={temperature} humidity={humidity} cloudCover={cloudCover} />

        {/* Cloud layer */}
        <CloudLayer cloudCover={cloudCover} windSpeed={windSpeed} />

        {/* Precipitation */}
        {precipitation > 0 && (
          <PrecipitationParticles precipitation={precipitation} temperature={temperature} />
        )}

        {/* Wind flow */}
        {windSpeed > 5 && (
          <WindFlow windSpeed={windSpeed} windDirection={windDirection} />
        )}

        {/* Controls */}
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          minDistance={5}
          maxDistance={15}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  )
}

