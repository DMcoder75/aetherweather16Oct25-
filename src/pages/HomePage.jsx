import { motion } from 'framer-motion'
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, Thermometer, Sunrise, Sunset, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

function HomePage({ weatherData, loading, location }) {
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

  if (!weatherData) {
    return (
      <Card className="max-w-md mx-auto border-red-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            Location Not Found
          </CardTitle>
          <CardDescription>Please try searching for a different location</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const { current, daily } = weatherData

  const getWeatherIcon = (code, size = 'w-16 h-16') => {
    if (code === 0) return <Sun className={`${size} text-purple-300`} />
    if (code <= 3) return <Cloud className={`${size} text-purple-400`} />
    if (code <= 67) return <CloudRain className={`${size} text-purple-500`} />
    return <Wind className={`${size} text-purple-300`} />
  }

  const getWeatherDescription = (code) => {
    if (code === 0) return 'Clear Sky'
    if (code <= 3) return 'Partly Cloudy'
    if (code <= 67) return 'Rainy'
    return 'Windy'
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Hero Weather Card */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden border-purple-500/30 bg-gradient-to-br from-card via-card to-purple-950/20">
          <CardHeader className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-red-600/20" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-3xl md:text-4xl mb-2">{weatherData.location}</CardTitle>
                  <CardDescription className="text-lg">
                    {getWeatherDescription(current.weather_code)}
                  </CardDescription>
                </div>
                <motion.div
                  animate={{ 
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ 
                    duration: 4, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {getWeatherIcon(current.weather_code)}
                </motion.div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <div className="text-7xl md:text-8xl font-bold bg-gradient-to-br from-purple-300 via-pink-300 to-red-300 bg-clip-text text-transparent">
                {current.temperature_2m.toFixed(1)}°C
              </div>
              <div className="text-lg text-muted-foreground mt-2">
                Feels like {current.apparent_temperature.toFixed(1)}°C
              </div>
            </motion.div>

            {/* Quick Stats Grid - Mobile First */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard
                icon={<Droplets className="w-5 h-5 text-purple-400" />}
                label="Humidity"
                value={`${current.relative_humidity_2m}%`}
                delay={0.3}
              />
              <StatCard
                icon={<Wind className="w-5 h-5 text-purple-400" />}
                label="Wind"
                value={`${current.wind_speed_10m.toFixed(1)} km/h`}
                delay={0.4}
              />
              <StatCard
                icon={<Gauge className="w-5 h-5 text-purple-400" />}
                label="Pressure"
                value={`${current.pressure_msl.toFixed(0)} hPa`}
                delay={0.5}
              />
              <StatCard
                icon={<Eye className="w-5 h-5 text-purple-400" />}
                label="Cloud Cover"
                value={`${current.cloud_cover}%`}
                delay={0.6}
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Today's Highlights */}
      <motion.div variants={itemVariants}>
        <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
          Today's Highlights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <HighlightCard
            icon={<Thermometer className="w-6 h-6 text-purple-400" />}
            title="Temperature Range"
            value={`${daily.temperature_2m_min[0].toFixed(0)}° - ${daily.temperature_2m_max[0].toFixed(0)}°C`}
            description="Today's min and max"
          />
          <HighlightCard
            icon={<Wind className="w-6 h-6 text-purple-400" />}
            title="Wind Gusts"
            value={`${current.wind_gusts_10m.toFixed(1)} km/h`}
            description={`Direction: ${current.wind_direction_10m}°`}
          />
          <HighlightCard
            icon={<Sunrise className="w-6 h-6 text-purple-400" />}
            title="Sunrise & Sunset"
            value={new Date(daily.sunrise[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            description={`Sunset: ${new Date(daily.sunset[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
          />
        </div>
      </motion.div>

      {/* Quick Forecast */}
      <motion.div variants={itemVariants}>
        <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
          Next 7 Days
        </h2>
        <Card className="border-purple-500/30">
          <CardContent className="p-4">
            <div className="space-y-3">
              {daily.temperature_2m_max.slice(0, 7).map((maxTemp, index) => {
                const minTemp = daily.temperature_2m_min[index]
                const date = new Date(daily.time[index])
                const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-purple-950/30 to-red-950/30 hover:from-purple-900/40 hover:to-red-900/40 transition-all cursor-pointer border border-purple-500/20"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-20 font-semibold text-purple-300">{dayName}</div>
                      {getWeatherIcon(daily.weather_code[index], 'w-8 h-8')}
                    </div>
                    <div className="flex items-center gap-4">
                      {daily.precipitation_probability_max[index] > 0 && (
                        <Badge variant="outline" className="border-purple-500/30 text-purple-300">
                          <Droplets className="w-3 h-3 mr-1" />
                          {daily.precipitation_probability_max[index]}%
                        </Badge>
                      )}
                      <div className="flex gap-3 text-sm min-w-[80px] justify-end">
                        <span className="font-bold text-purple-200">{maxTemp.toFixed(0)}°</span>
                        <span className="text-muted-foreground">{minTemp.toFixed(0)}°</span>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

function StatCard({ icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-br from-purple-950/50 to-red-950/30 border border-purple-500/20 hover:border-purple-500/40 transition-all"
    >
      {icon}
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-semibold text-purple-200">{value}</div>
      </div>
    </motion.div>
  )
}

function HighlightCard({ icon, title, value, description }) {
  return (
    <Card className="border-purple-500/30 bg-gradient-to-br from-card to-purple-950/20 hover:border-purple-500/50 transition-all">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-purple-500/20">
            {icon}
          </div>
          <div className="flex-1">
            <div className="text-sm text-muted-foreground mb-1">{title}</div>
            <div className="text-2xl font-bold text-purple-200">{value}</div>
            <div className="text-xs text-muted-foreground mt-1">{description}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default HomePage

