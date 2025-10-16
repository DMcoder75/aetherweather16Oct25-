import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, Thermometer, Sunrise, Sunset, AlertCircle, Sparkles, Zap, Brain, TrendingUp, Calendar, CloudDrizzle, Snowflake, CloudLightning } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { dalsiaiGenerateText } from '../lib/dalsiApi.js'
import { generateEventBasedForecast } from '../lib/eventBasedAnalysis.js'
import { generateClothingRecommendations, findOptimalTimeWindows, analyzeWeatherVolatility } from '../lib/weatherAnalysis.js'
import AIVisualConditionAnalysis from '../components/AIVisualConditionAnalysis.jsx'
import VisualConditionAnalysis from '../components/VisualConditionAnalysis.jsx'

function HomePage({ weatherData, loading, location, navigateTo }) {
  const [aiInsight, setAiInsight] = useState('')
  const [rapidChanges, setRapidChanges] = useState([])
  const [weatherEvents, setWeatherEvents] = useState([])
  const [eventAnalysis, setEventAnalysis] = useState(null)
  const [clothingRecs, setClothingRecs] = useState([])
  const [optimalWindows, setOptimalWindows] = useState([])
  const [volatility, setVolatility] = useState(null)

  useEffect(() => {
    if (weatherData) {
      generateQuickInsight()
      detectRapidChanges()
      analyzeWeatherData()
    }
  }, [weatherData])

  const analyzeWeatherData = async () => {
    if (!weatherData) return
    
    // Generate event-based forecast
    const eventForecast = await generateEventBasedForecast(weatherData, location)
    setWeatherEvents(eventForecast.events)
    setEventAnalysis(eventForecast.aiAnalysis)
    
    // Generate clothing recommendations
    const clothing = generateClothingRecommendations(weatherData.current, weatherData.hourly)
    setClothingRecs(clothing)
    
    // Find optimal time windows
    const windows = findOptimalTimeWindows(weatherData.hourly)
    setOptimalWindows(windows)
    
    // Analyze volatility
    const vol = analyzeWeatherVolatility(weatherData.hourly)
    setVolatility(vol)
  }

  const generateQuickInsight = () => {
    if (!weatherData) return

    const { current, daily } = weatherData
    const temp = current.temperature_2m
    const humidity = current.relative_humidity_2m
    const windSpeed = current.wind_speed_10m
    const precipitation = current.precipitation

    let insight = ''

    if (temp > 30) {
      insight = `🌡️ **High Temperature Alert**: Current temperature is ${temp.toFixed(1)}°C. The warm air mass is creating thermal expansion, leading to increased atmospheric pressure. UV index is ${daily.uv_index_max[0].toFixed(1)}. Stay hydrated, use sunscreen, and avoid prolonged sun exposure during peak hours.`
    } else if (temp < 5) {
      insight = `❄️ **Cold Weather Advisory**: Temperature has dropped to ${temp.toFixed(1)}°C. A polar air mass has moved into the region, bringing dense, cold air. Wind chill factor makes it feel like ${current.apparent_temperature.toFixed(1)}°C. Dress in layers and watch for ice formation on roads.`
    } else if (precipitation > 0) {
      insight = `🌧️ **Active Precipitation**: Currently experiencing ${precipitation}mm of precipitation. Moisture-laden air is rising and cooling, causing water vapor to condense. Visibility may be reduced. Expect wet conditions and potential localized flooding in low-lying areas.`
    } else if (windSpeed > 20) {
      insight = `💨 **Strong Wind Warning**: Wind speeds reaching ${windSpeed.toFixed(1)} km/h with gusts up to ${current.wind_gusts_10m.toFixed(1)} km/h. Pressure gradients are driving rapid air movement from ${current.wind_direction_10m}°. Secure loose objects and exercise caution outdoors, especially in exposed areas.`
    } else if (humidity > 80) {
      insight = `💧 **High Humidity Conditions**: Humidity levels at ${humidity}%. The air is saturated with moisture, reducing evaporation rates and making it feel warmer than actual temperature. Expect muggy conditions and potential fog formation during cooler hours.`
    } else {
      insight = `✨ **Favorable Conditions**: Atmospheric pressure is stable at ${current.pressure_msl.toFixed(0)} hPa with balanced temperature (${temp.toFixed(1)}°C) and moderate humidity (${humidity}%). Cloud cover at ${current.cloud_cover}%. Ideal conditions for outdoor activities.`
    }

    setAiInsight(insight)
  }

  const detectRapidChanges = () => {
    if (!weatherData) return

    const changes = []
    const { hourly } = weatherData
    const hoursToCheck = 24

    for (let i = 1; i < Math.min(hoursToCheck, hourly.temperature_2m.length); i++) {
      const tempChange = Math.abs(hourly.temperature_2m[i] - hourly.temperature_2m[i - 1])
      const precipChange = Math.abs(hourly.precipitation_probability[i] - hourly.precipitation_probability[i - 1])

      if (tempChange > 5) {
        changes.push({
          hour: i,
          type: 'temperature',
          description: `Rapid ${hourly.temperature_2m[i] > hourly.temperature_2m[i - 0] ? 'rise' : 'drop'} of ${tempChange.toFixed(1)}°C`,
          severity: tempChange > 10 ? 'severe' : 'moderate',
          time: new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        })
      }

      if (precipChange > 30) {
        changes.push({
          hour: i,
          type: 'precipitation',
          description: `Precipitation probability ${hourly.precipitation_probability[i] > hourly.precipitation_probability[i - 0] ? 'increasing' : 'decreasing'} by ${precipChange}%`,
          severity: hourly.precipitation_probability[i] > 70 ? 'moderate' : 'normal',
          time: new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        })
      }
    }

    setRapidChanges(changes.slice(0, 5))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    )
  }

  if (!weatherData) {
    return (
      <Card className="max-w-md mx-auto border-accent/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-accent" />
            Location Not Found
          </CardTitle>
          <CardDescription>Please try searching for a different location</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const { current, daily } = weatherData

  const getWeatherIcon = (code, size = 'w-12 h-12') => {
    if (code === 0) return <Sun className={`${size} text-primary`} />
    if (code <= 3) return <Cloud className={`${size} text-primary`} />
    if (code <= 67) return <CloudRain className={`${size} text-primary`} />
    return <Wind className={`${size} text-primary`} />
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
        <Card className="overflow-hidden border-primary/30 bg-card/80 backdrop-blur-sm">
          <CardHeader className="relative">
            <div className="absolute inset-0 bg-primary/10" />
            <div className="relative">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl md:text-2xl mb-1 text-foreground">{weatherData.location}</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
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
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Left side: Temperature and Stats */}
              <div className="flex-1">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="mb-4"
                >
                  <div className="text-5xl md:text-6xl font-bold text-primary">
                    {current.temperature_2m.toFixed(1)}°C
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Feels like {current.apparent_temperature.toFixed(1)}°C
                  </div>
                </motion.div>

                {/* Quick Stats Grid - Mobile First */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <StatCard
                icon={<Droplets className="w-4 h-4 text-primary" />}
                label="Humidity"
                value={`${current.relative_humidity_2m}%`}
                delay={0.3}
              />
              <StatCard
                icon={<Wind className="w-4 h-4 text-primary" />}
                label="Wind"
                value={`${current.wind_speed_10m.toFixed(1)} km/h`}
                delay={0.4}
              />
              <StatCard
                icon={<Gauge className="w-4 h-4 text-primary" />}
                label="Pressure"
                value={`${current.pressure_msl.toFixed(0)} hPa`}
                delay={0.5}
              />
              <StatCard
                icon={<Eye className="w-4 h-4 text-primary" />}
                label="Cloud Cover"
                value={`${current.cloud_cover}%`}
                delay={0.6}
              />
              <StatCard
                icon={<Sunrise className="w-4 h-4 text-primary" />}
                label="Sunrise"
                value={new Date(daily.sunrise[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                delay={0.7}
              />
              <StatCard
                icon={<Sunset className="w-4 h-4 text-primary" />}
                label="Sunset"
                value={new Date(daily.sunset[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                delay={0.8}
              />
                </div>
              </div>

              {/* Right side: Next 5 Hours */}
              <div className="lg:w-80 shrink-0">
                <h3 className="text-lg font-semibold mb-3 text-foreground">Next 5 Hours:</h3>
                <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
                  {weatherData.hourly.time.slice(0, 5).map((time, index) => {
                    const hour = new Date(time)
                    const temp = weatherData.hourly.temperature_2m[index]
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        className="flex items-center justify-between gap-4 p-3 rounded-lg bg-background/50 border border-primary/20 min-w-[200px] lg:min-w-0"
                      >
                        <div className="text-sm text-muted-foreground whitespace-nowrap">
                          {hour.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-lg font-bold text-primary">
                          {temp.toFixed(0)}°C
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Event-Based Forecast - High Priority Weather Events */}
      {weatherEvents.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border-accent/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-accent" />
                <CardTitle>Upcoming Weather Events</CardTitle>
              </div>
              <CardDescription>High-probability events detected in the next 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weatherEvents.slice(0, 5).map((event, index) => {
                  const eventIcons = {
                    heatwave: <Thermometer className="w-5 h-5 text-accent" />,
                    cold_snap: <Snowflake className="w-5 h-5 text-primary" />,
                    heavy_rain: <CloudDrizzle className="w-5 h-5 text-primary" />,
                    thunderstorm: <CloudLightning className="w-5 h-5 text-accent" />,
                    strong_wind: <Wind className="w-5 h-5 text-accent" />,
                    cold_front: <Thermometer className="w-5 h-5 text-primary" />,
                    warm_front: <Thermometer className="w-5 h-5 text-accent" />
                  }
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-primary/20"
                    >
                      {eventIcons[event.type] || <AlertCircle className="w-5 h-5 text-primary" />}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <Badge variant="outline" className="border-accent/30 text-accent text-xs font-semibold">
                            {event.probability}% probability
                          </Badge>
                          <Badge variant="outline" className="border-primary/30 text-primary text-xs">
                            {event.day}
                          </Badge>
                          {event.severity && (
                            <Badge variant="outline" className={`text-xs ${event.severity === 'extreme' || event.severity === 'high' ? 'border-accent/30 text-accent' : 'border-primary/30 text-primary'}`}>
                              {event.severity}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-medium text-foreground mb-1 capitalize">
                          {event.type.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-muted-foreground">{event.description}</p>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
              
              {eventAnalysis && (
                <div className="mt-4 p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">AI Analysis</span>
                  </div>
                  <p className="text-xs leading-relaxed text-foreground whitespace-pre-wrap">{eventAnalysis}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick AI Insight */}
      {aiInsight && (
        <motion.div variants={itemVariants}>
          <Card className="border-primary/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <CardTitle>Current Conditions Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm leading-relaxed text-foreground"
              >
                {aiInsight}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* AI Visual Condition Analysis */}
      <motion.div variants={itemVariants}>
        <AIVisualConditionAnalysis weatherData={weatherData} />
      </motion.div>

      {/* Visual Condition Analysis (Hexagonal Metric Matrix) */}
      <motion.div variants={itemVariants}>
        <VisualConditionAnalysis weatherData={weatherData} />
      </motion.div>

      {/* Rapid Weather Changes */}
      {rapidChanges.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border-accent/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent" />
                <CardTitle>Rapid Weather Changes Detected</CardTitle>
              </div>
              <CardDescription>Significant changes expected in the next 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {rapidChanges.map((change, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-primary/20"
                  >
                    <AlertTriangle className={`w-5 h-5 mt-0.5 ${change.severity === 'severe' ? 'text-accent' : 'text-primary'}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="border-primary/30 text-primary text-xs">
                          {change.time}
                        </Badge>
                        <Badge variant="outline" className={`text-xs ${change.severity === 'severe' ? 'border-accent/30 text-accent' : 'border-primary/30 text-primary'}`}>
                          {change.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-foreground">{change.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Today's Highlights */}
      <motion.div variants={itemVariants}>
        <h2 className="text-2xl font-bold mb-4 text-primary">
          Today's Highlights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <HighlightCard
            icon={<Thermometer className="w-6 h-6 text-primary" />}
            title="Temperature Range"
            value={`${daily.temperature_2m_min[0].toFixed(0)}° - ${daily.temperature_2m_max[0].toFixed(0)}°C`}
            description="Today's min and max"
          />
          <HighlightCard
            icon={<Wind className="w-6 h-6 text-primary" />}
            title="Wind Gusts"
            value={`${current.wind_gusts_10m.toFixed(1)} km/h`}
            description={`Direction: ${current.wind_direction_10m}°`}
          />
          <HighlightCard
            icon={<Sunrise className="w-6 h-6 text-primary" />}
            title="Sunrise & Sunset"
            value={new Date(daily.sunrise[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            description={`Sunset: ${new Date(daily.sunset[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
          />
        </div>
      </motion.div>

      {/* Hourly Temperature Chart */}
      <motion.div variants={itemVariants}>
        <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-primary" />
              <CardTitle>Hourly Temperature Today</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="relative h-48 overflow-x-auto">
              <div className="flex items-end justify-between h-full gap-2 min-w-max px-2">
                {weatherData.hourly.time.slice(0, 24).map((time, index) => {
                  const temp = weatherData.hourly.temperature_2m[index]
                  const maxTemp = Math.max(...weatherData.hourly.temperature_2m.slice(0, 24))
                  const minTemp = Math.min(...weatherData.hourly.temperature_2m.slice(0, 24))
                  const tempRange = maxTemp - minTemp
                  const height = tempRange > 0 ? ((temp - minTemp) / tempRange) * 100 : 50
                  const hour = new Date(time)
                  
                  return (
                    <div key={index} className="flex flex-col items-center gap-2 flex-1 min-w-[40px]">
                      <div className="text-xs font-semibold text-primary">
                        {temp.toFixed(0)}°
                      </div>
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: index * 0.02, duration: 0.5 }}
                        className="w-full bg-gradient-to-t from-primary/60 to-primary rounded-t-sm min-h-[20px]"
                      />
                      <div className="text-xs text-muted-foreground">
                        {hour.getHours().toString().padStart(2, '0')}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Forecast */}
      <motion.div variants={itemVariants}>
        <h2 className="text-2xl font-bold mb-4 text-primary">
          Next 7 Days
        </h2>
        <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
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
                    className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background/70 transition-all cursor-pointer border border-primary/20"
                    onClick={() => navigateTo('forecast', { dayIndex: index })} // Navigate to ForecastPage with dayIndex
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-20 font-semibold text-primary">{dayName}</div>
                      {getWeatherIcon(daily.weather_code[index], 'w-8 h-8')}
                    </div>
                    <div className="flex items-center gap-4">
                      {daily.precipitation_probability_max[index] > 0 && (
                        <Badge variant="outline" className="border-primary/30 text-primary">
                          <Droplets className="w-3 h-3 mr-1" />
                          {daily.precipitation_probability_max[index]}%
                        </Badge>
                      )}
                      <div className="flex gap-3 text-sm min-w-[80px] justify-end">
                        <span className="font-bold text-primary">{maxTemp.toFixed(0)}°</span>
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
      className="flex items-center gap-2 p-2 rounded-lg bg-card/50 border border-primary/20 hover:border-primary/40 transition-all"
    >
      {icon}
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm font-semibold text-primary">{value}</div>
      </div>
    </motion.div>
  )
}

function HighlightCard({ icon, title, value, description }) {
  return (
    <Card className="border-primary/30 bg-card/50 hover:border-primary/50 transition-all">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary/20">
            {icon}
          </div>
          <div className="flex-1">
            <div className="text-sm text-muted-foreground mb-1">{title}</div>
            <div className="text-2xl font-bold text-primary">{value}</div>
            <div className="text-xs text-muted-foreground mt-1">{description}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default HomePage

