import { motion } from 'framer-motion'
import { Radar, Satellite, Cloud, Droplets, Wind } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

function LiveRadarPage({ weatherData, loading, location }) {
  if (loading) {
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-lg bg-gradient-to-br from-purple-600 to-red-600">
          <Radar className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
            Live Weather Radar
          </h1>
          <p className="text-sm text-muted-foreground">Real-time weather visualization</p>
        </div>
      </div>

      {/* Radar Visualization */}
      <Card className="border-purple-500/30 overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Weather Radar Map</CardTitle>
              <CardDescription>{location}</CardDescription>
            </div>
            <Badge variant="outline" className="border-purple-500/30 text-purple-300">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full bg-purple-400 mr-2"
              />
              Live
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-gradient-to-br from-purple-950/50 to-red-950/30 rounded-lg border border-purple-500/20 flex items-center justify-center relative overflow-hidden">
            {/* Animated radar effect */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 opacity-20"
              style={{
                background: 'conic-gradient(from 0deg, transparent 0%, rgba(168, 85, 247, 0.4) 50%, transparent 100%)'
              }}
            />
            <div className="relative z-10 text-center">
              <Satellite className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <p className="text-lg font-semibold text-purple-200">Live Radar Visualization</p>
              <p className="text-sm text-muted-foreground mt-2">Real-time weather data integration</p>
            </div>
          </div>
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
          value={weatherData?.current.wind_speed_10m.toFixed(1) || 0}
          unit="km/h"
        />
      </div>
    </motion.div>
  )
}

function LayerCard({ icon, title, value, unit }) {
  return (
    <Card className="border-purple-500/30 bg-gradient-to-br from-card to-purple-950/20">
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

