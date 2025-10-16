import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Layers as LayersIcon, ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'

export default function WeatherMapView({ 
  latitude, 
  longitude, 
  location, 
  weatherData,
  mapType = 'pressure' // pressure, temperature, wind, precipitation, clouds
}) {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [activeLayer, setActiveLayer] = useState(mapType)

  useEffect(() => {
    // Load Leaflet dynamically
    if (!window.L) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)

      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => {
        setMapLoaded(true)
        initializeMap()
      }
      document.head.appendChild(script)
    } else {
      setMapLoaded(true)
      initializeMap()
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (mapLoaded && mapRef.current) {
      updateMapLayer()
    }
  }, [activeLayer, mapLoaded])

  const initializeMap = () => {
    if (!window.L || !mapContainerRef.current || mapRef.current) return

    // Initialize map centered on location
    const map = window.L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 6,
      zoomControl: false
    })

    // Add base map layer (OpenStreetMap)
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map)

    // Add location marker
    const marker = window.L.marker([latitude, longitude], {
      icon: window.L.divIcon({
        className: 'custom-marker',
        html: `<div style="background: #8b5cf6; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      })
    }).addTo(map)

    marker.bindPopup(`<strong>${location}</strong><br/>
      ${weatherData?.current?.temperature_2m?.toFixed(1)}°C<br/>
      ${weatherData?.current?.weather_code ? getWeatherDescription(weatherData.current.weather_code) : ''}
    `)

    mapRef.current = map

    // Add weather overlay layer
    updateMapLayer()
  }

  const updateMapLayer = () => {
    if (!mapRef.current || !window.L) return

    // Remove existing weather layers
    mapRef.current.eachLayer((layer) => {
      if (layer.options && layer.options.weatherLayer) {
        mapRef.current.removeLayer(layer)
      }
    })

    // Add new weather layer based on active type
    const apiKey = 'YOUR_OPENWEATHERMAP_API_KEY' // Note: In production, use environment variable
    let layerUrl = ''

    switch (activeLayer) {
      case 'pressure':
        layerUrl = `https://tile.openweathermap.org/map/pressure_new/{z}/{x}/{y}.png?appid=${apiKey}`
        break
      case 'temperature':
        layerUrl = `https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${apiKey}`
        break
      case 'wind':
        layerUrl = `https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${apiKey}`
        break
      case 'precipitation':
        layerUrl = `https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${apiKey}`
        break
      case 'clouds':
        layerUrl = `https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${apiKey}`
        break
      default:
        return
    }

    // For now, we'll use a custom canvas overlay since we don't have OpenWeatherMap API key
    // This creates a visual representation based on current weather data
    addCustomWeatherOverlay()
  }

  const addCustomWeatherOverlay = () => {
    if (!mapRef.current || !weatherData) return

    const canvas = document.createElement('canvas')
    const bounds = mapRef.current.getBounds()
    
    // Create custom overlay based on weather data
    const overlay = window.L.imageOverlay(
      createWeatherOverlayImage(),
      bounds,
      { 
        opacity: 0.5,
        weatherLayer: true
      }
    ).addTo(mapRef.current)
  }

  const createWeatherOverlayImage = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 600
    const ctx = canvas.getContext('2d')

    // Draw weather visualization based on type
    switch (activeLayer) {
      case 'pressure':
        drawPressureOverlay(ctx, canvas.width, canvas.height)
        break
      case 'temperature':
        drawTemperatureOverlay(ctx, canvas.width, canvas.height)
        break
      case 'wind':
        drawWindOverlay(ctx, canvas.width, canvas.height)
        break
      case 'precipitation':
        drawPrecipitationOverlay(ctx, canvas.width, canvas.height)
        break
      case 'clouds':
        drawCloudOverlay(ctx, canvas.width, canvas.height)
        break
    }

    return canvas.toDataURL()
  }

  const drawPressureOverlay = (ctx, width, height) => {
    const pressure = weatherData?.current?.pressure_msl || 1013

    // Create gradient based on pressure
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width/2)
    
    if (pressure > 1020) {
      // High pressure - blue tones
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.3)')
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)')
    } else if (pressure < 1000) {
      // Low pressure - red tones
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.3)')
      gradient.addColorStop(1, 'rgba(239, 68, 68, 0)')
    } else {
      // Normal pressure - green tones
      gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)')
      gradient.addColorStop(1, 'rgba(34, 197, 94, 0)')
    }

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }

  const drawTemperatureOverlay = (ctx, width, height) => {
    const temp = weatherData?.current?.temperature_2m || 15

    // Create gradient based on temperature
    const gradient = ctx.createLinearGradient(0, 0, width, 0)
    
    if (temp > 25) {
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.4)')
      gradient.addColorStop(1, 'rgba(251, 146, 60, 0.2)')
    } else if (temp > 15) {
      gradient.addColorStop(0, 'rgba(251, 146, 60, 0.3)')
      gradient.addColorStop(1, 'rgba(250, 204, 21, 0.2)')
    } else if (temp > 5) {
      gradient.addColorStop(0, 'rgba(34, 197, 94, 0.3)')
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)')
    } else {
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)')
      gradient.addColorStop(1, 'rgba(147, 197, 253, 0.2)')
    }

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }

  const drawWindOverlay = (ctx, width, height) => {
    const windSpeed = weatherData?.current?.wind_speed_10m || 0
    const windDirection = weatherData?.current?.wind_direction_10m || 0

    // Draw wind flow lines
    ctx.strokeStyle = `rgba(6, 182, 212, ${Math.min(windSpeed / 50, 0.6)})`
    ctx.lineWidth = 2

    const angle = (windDirection * Math.PI) / 180
    const spacing = 50

    for (let y = 0; y < height; y += spacing) {
      for (let x = 0; x < width; x += spacing) {
        const length = windSpeed * 2
        const endX = x + Math.cos(angle) * length
        const endY = y + Math.sin(angle) * length

        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(endX, endY)
        ctx.stroke()

        // Arrow head
        const headLength = 10
        const headAngle = Math.PI / 6
        ctx.beginPath()
        ctx.moveTo(endX, endY)
        ctx.lineTo(
          endX - headLength * Math.cos(angle - headAngle),
          endY - headLength * Math.sin(angle - headAngle)
        )
        ctx.moveTo(endX, endY)
        ctx.lineTo(
          endX - headLength * Math.cos(angle + headAngle),
          endY - headLength * Math.sin(angle + headAngle)
        )
        ctx.stroke()
      }
    }
  }

  const drawPrecipitationOverlay = (ctx, width, height) => {
    const precipitation = weatherData?.current?.precipitation || 0

    if (precipitation > 0) {
      // Draw rain effect
      const gradient = ctx.createLinearGradient(0, 0, 0, height)
      gradient.addColorStop(0, 'rgba(99, 102, 241, 0)')
      gradient.addColorStop(1, 'rgba(99, 102, 241, 0.5)')
      
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)

      // Add rain drops
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)'
      ctx.lineWidth = 2
      
      for (let i = 0; i < precipitation * 50; i++) {
        const x = Math.random() * width
        const y = Math.random() * height
        const length = 10 + Math.random() * 20
        
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x, y + length)
        ctx.stroke()
      }
    }
  }

  const drawCloudOverlay = (ctx, width, height) => {
    const cloudCover = weatherData?.current?.cloud_cover || 0

    // Draw cloud coverage
    const opacity = cloudCover / 100 * 0.6
    ctx.fillStyle = `rgba(148, 163, 184, ${opacity})`
    
    // Draw cloud shapes
    for (let i = 0; i < cloudCover / 10; i++) {
      const x = Math.random() * width
      const y = Math.random() * height
      const radius = 30 + Math.random() * 50
      
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const getWeatherDescription = (code) => {
    const weatherCodes = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      95: 'Thunderstorm'
    }
    return weatherCodes[code] || 'Unknown'
  }

  const layerOptions = [
    { id: 'pressure', label: 'Pressure', color: 'blue' },
    { id: 'temperature', label: 'Temperature', color: 'red' },
    { id: 'wind', label: 'Wind', color: 'cyan' },
    { id: 'precipitation', label: 'Precipitation', color: 'indigo' },
    { id: 'clouds', label: 'Clouds', color: 'gray' }
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative rounded-lg overflow-hidden border border-purple-500/20"
    >
      {/* Layer Selector */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
        {layerOptions.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={activeLayer === option.id ? 'default' : 'outline'}
            onClick={() => setActiveLayer(option.id)}
            className={`${
              activeLayer === option.id 
                ? 'bg-purple-600 hover:bg-purple-700' 
                : 'bg-black/50 border-purple-500/30 hover:bg-purple-500/20'
            }`}
          >
            <LayersIcon className="w-3 h-3 mr-1" />
            {option.label}
          </Button>
        ))}
      </div>

      {/* Map Info Badge */}
      <div className="absolute top-4 right-4 z-10">
        <Badge variant="outline" className="bg-black/70 border-purple-500/30 text-white">
          <MapPin className="w-3 h-3 mr-1" />
          {location}
        </Badge>
      </div>

      {/* Map Container */}
      <div 
        ref={mapContainerRef} 
        className="w-full h-[400px] bg-slate-900"
        style={{ minHeight: '400px' }}
      />

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-black/70 backdrop-blur-sm rounded-lg p-3 border border-purple-500/30">
        <div className="text-xs font-semibold text-purple-300 mb-2">
          {layerOptions.find(l => l.id === activeLayer)?.label} Layer
        </div>
        <div className="text-xs text-gray-300">
          {activeLayer === 'pressure' && `${weatherData?.current?.pressure_msl?.toFixed(0)} hPa`}
          {activeLayer === 'temperature' && `${weatherData?.current?.temperature_2m?.toFixed(1)}°C`}
          {activeLayer === 'wind' && `${weatherData?.current?.wind_speed_10m?.toFixed(1)} km/h`}
          {activeLayer === 'precipitation' && `${weatherData?.current?.precipitation?.toFixed(1)} mm`}
          {activeLayer === 'clouds' && `${weatherData?.current?.cloud_cover}% coverage`}
        </div>
      </div>
    </motion.div>
  )
}

