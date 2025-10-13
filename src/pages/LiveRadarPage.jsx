import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radar, Satellite, Cloud, Droplets, Wind, Play, Pause, SkipBack, SkipForward } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { 
  fetchWeatherMaps, 
  getPastRadarFrames, 
  constructRadarCoordinateUrl,
  formatRadarTime,
  COLOR_SCHEMES 
} from '../lib/rainviewerApi.js'

function LiveRadarPage({ weatherData, loading, location, coordinates }) {
  const [radarData, setRadarData] = useState(null)
  const [radarLoading, setRadarLoading] = useState(true)
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [radarFrames, setRadarFrames] = useState([])

  // Fetch RainViewer radar data
  useEffect(() => {
    const loadRadarData = async () => {
      try {
        setRadarLoading(true)
        const data = await fetchWeatherMaps()
        setRadarData(data)
        const frames = getPastRadarFrames(data)
        setRadarFrames(frames)
        if (frames.length > 0) {
          setCurrentFrameIndex(frames.length - 1) // Start with latest frame
        }
      } catch (error) {
        console.error('Error loading radar data:', error)
      } finally {
        setRadarLoading(false)
      }
    }

    loadRadarData()
    // Refresh radar data every 5 minutes
    const interval = setInterval(loadRadarData, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  // Animation playback
  useEffect(() => {
    if (!isPlaying || radarFrames.length === 0) return

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => {
        if (prev >= radarFrames.length - 1) {
          return 0 // Loop back to start
        }
        return prev + 1
      })
    }, 500) // Change frame every 500ms

    return () => clearInterval(interval)
  }, [isPlaying, radarFrames.length])

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying)
  }

  const handlePrevFrame = () => {
    setIsPlaying(false)
    setCurrentFrameIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNextFrame = () => {
    setIsPlaying(false)
    setCurrentFrameIndex((prev) => Math.min(radarFrames.length - 1, prev + 1))
  }

  const getCurrentRadarImageUrl = () => {
    if (!radarData || !radarFrames.length || !coordinates) return null
    
    const currentFrame = radarFrames[currentFrameIndex]
    if (!currentFrame) return null

    // Use coordinates from weather data (default to London if not available)
    const lat = coordinates?.latitude || 51.5074
    const lon = coordinates?.longitude || -0.1278
    
    return constructRadarCoordinateUrl(
      radarData.host,
      currentFrame.path,
      6, // Zoom level (max 10 for free users)
      lat,
      lon,
      512, // Image size
      COLOR_SCHEMES.TITAN, // Color scheme
      '1_1' // Options (smooth + snow)
    )
  }

  if (loading || radarLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    )
  }

  const currentFrame = radarFrames[currentFrameIndex]
  const radarImageUrl = getCurrentRadarImageUrl()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-lg bg-primary/80">
          <Radar className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
            Live Weather Radar
          </h1>
          <p className="text-sm text-muted-foreground">Real-time weather visualization powered by RainViewer</p>
        </div>
      </div>

      {/* Radar Visualization */}
      <Card className="border-primary/30 overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Weather Radar Map</CardTitle>
              <CardDescription>{location}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {currentFrame && (
                <Badge variant="outline" className="border-primary/30 text-primary">
                  {formatRadarTime(currentFrame.time)}
                </Badge>
              )}
              <Badge variant="outline" className="border-primary/30 text-primary">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-primary mr-2"
                />
                Live
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-background/50 rounded-lg border border-primary/20 flex items-center justify-center relative overflow-hidden">
            {radarImageUrl ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentFrameIndex}
                  src={radarImageUrl}
                  alt="Weather Radar"
                  className="absolute inset-0 w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  onError={(e) => {
                    console.error("Radar image failed to load:", radarImageUrl);
                    e.target.style.display = 'none'
                  }}
                />
              </AnimatePresence>
            ) : (
              <div className="relative z-10 text-center">
                <Satellite className="w-16 h-16 text-primary mx-auto mb-4" />
                <p className="text-lg font-semibold text-primary">Live Radar Visualization</p>
                <p className="text-sm text-muted-foreground mt-2">Loading radar data...</p>
              </div>
            )}
            
            {/* Animated radar sweep overlay */}
            {radarImageUrl && (
              <motion.div
                animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                  background: 'conic-gradient(from 0deg, transparent 0%, var(--primary-rgb-06) 50%, transparent 100%)'
                }}
              />
            )}
          </div>

          {/* Radar Controls */}
          {radarFrames.length > 0 && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevFrame}
                  disabled={currentFrameIndex === 0}
                  className="border-primary/30 hover:bg-primary/20"
                >
                  <SkipBack className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePlayPause}
                  className="border-primary/30 hover:bg-primary/20"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNextFrame}
                  disabled={currentFrameIndex === radarFrames.length - 1}
                  className="border-primary/30 hover:bg-primary/20"
                >
                  <SkipForward className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Timeline */}
              <div className="flex items-center gap-1">
                {radarFrames.map((frame, index) => (
                  <button
                    key={frame.time}
                    onClick={() => {
                      setIsPlaying(false)
                      setCurrentFrameIndex(index)
                    }}
                    className={`flex-1 h-2 rounded-full transition-all ${index === currentFrameIndex ? 'bg-primary' : index < currentFrameIndex ? 'bg-primary/50' : 'bg-primary/20'}`}
                    title={formatRadarTime(frame.time)}
                  />
                ))}
              </div>
              
              <div className="text-center text-xs text-muted-foreground">
                Frame {currentFrameIndex + 1} of {radarFrames.length} • Past 2 hours
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Weather Layers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <LayerCard
          icon={<Cloud className="w-6 h-6 text-purple-400" />}
          title="Cloud Cover"
          value={weatherData?.current.cloud_cover || 0}
          unit="%"
        />
        <LayerCard
          icon={<Droplets className="w-6 h-6 text-purple-400" />}
          title="Precipitation"
          value={weatherData?.current.precipitation || 0}
          unit="mm"
        />
        <LayerCard
          icon={<Wind className="w-6 h-6 text-purple-400" />}
          title="Wind Speed"
          value={weatherData?.current.wind_speed_10m?.toFixed(1) || 0}
          unit="km/h"
        />
      </div>

      {/* Attribution */}
      <div className="text-center text-xs text-muted-foreground">
        Radar data provided by{' '}
        <a 
          href="https://www.rainviewer.com/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-purple-400 hover:text-purple-300 underline"
        >
          RainViewer
        </a>
      </div>
    </motion.div>
  )
}

function LayerCard({ icon, title, value, unit }) {
  return (
    <Card className="border-primary/30 bg-card/50">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/20">
            {icon}
          </div>
          <div className="flex-1">
            <div className="text-sm text-muted-foreground">{title}</div>
            <div className="text-2xl font-bold text-purple-200">
              {value}{unit}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default LiveRadarPage

