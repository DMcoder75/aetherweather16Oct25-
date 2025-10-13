import { motion } from 'framer-motion'
import { Calendar, Clock, Cloud, CloudRain, Sun, Wind, Droplets, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function ForecastPage({ weatherData, loading, location, pageParams }) {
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
          <CardTitle>No Weather Data</CardTitle>
          <CardDescription>Please search for a location first</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const getWeatherIcon = (code, size = 'w-8 h-8') => {
    if (code === 0) return <Sun className={`${size} text-purple-300`} />
    if (code <= 3) return <Cloud className={`${size} text-purple-400`} />
    if (code <= 67) return <CloudRain className={`${size} text-purple-500`} />
    return <Wind className={`${size} text-purple-300`} />
  }

  // Prepare hourly chart data (next 24 hours)
  const selectedDayIndex = pageParams.dayIndex || 0;
  const startHourIndex = selectedDayIndex * 24;
  const endHourIndex = startHourIndex + 24;

  const hourlyChartData = weatherData.hourly.time.slice(startHourIndex, endHourIndex).map((time, index) => ({
    time: new Date(time).toLocaleTimeString('en-US', { hour: '2-digit' }),
    temp: weatherData.hourly.temperature_2m[index],
    precip: weatherData.hourly.precipitation_probability[index]
  }))

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-lg bg-primary/80">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-primary">
            Detailed Forecast
          </h1>
          <p className="text-sm text-muted-foreground">{location}</p>
        </div>
      </div>

      {/* Hourly Temperature Chart */}
      <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            <CardTitle>24-Hour Temperature & Precipitation</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={hourlyChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 85, 247, 0.1)" />
              <XAxis 
                dataKey="time" 
                stroke="rgba(168, 85, 247, 0.5)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                yAxisId="left"
                stroke="rgba(168, 85, 247, 0.5)"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                stroke="rgba(239, 68, 68, 0.5)"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(17, 24, 39, 0.9)',
                  border: '1px solid rgba(168, 85, 247, 0.3)',
                  borderRadius: '8px'
                }}
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="temp" 
                stroke="rgba(168, 85, 247, 1)" 
                strokeWidth={2}
                dot={{ fill: 'rgba(168, 85, 247, 1)' }}
                name="Temperature (°C)"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="precip" 
                stroke="rgba(239, 68, 68, 1)" 
                strokeWidth={2}
                dot={{ fill: 'rgba(239, 68, 68, 1)' }}
                name="Precipitation (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hourly Forecast */}
      <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <CardTitle>Hourly Forecast</CardTitle>
          </div>
          <CardDescription>Next 24 hours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {weatherData.hourly.time.slice(0, 24).map((time, index) => {
              const hour = new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
              const temp = weatherData.hourly.temperature_2m[index]
              const precip = weatherData.hourly.precipitation_probability[index]
              const code = weatherData.hourly.weather_code[index]

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className="p-3 rounded-lg bg-background/50 border border-primary/20 text-center"
                >
                  <div className="text-xs text-muted-foreground mb-2">{hour}</div>
                  <div className="flex justify-center mb-2">
                    {getWeatherIcon(code, 'w-6 h-6')}
                  </div>
                  <div className="text-lg font-bold text-purple-200">{temp.toFixed(0)}°</div>
                  {precip > 0 && (
                    <div className="flex items-center justify-center gap-1 text-xs text-purple-300 mt-1">
                      <Droplets className="w-3 h-3" />
                      {precip}%
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* 14-Day Forecast */}
      <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-400" />
            <CardTitle>14-Day Forecast</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weatherData.daily.time.map((time, index) => {
              const date = new Date(time)
              const dayName = index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short' })
              const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              const maxTemp = weatherData.daily.temperature_2m_max[index]
              const minTemp = weatherData.daily.temperature_2m_min[index]
              const precipProb = weatherData.daily.precipitation_probability_max[index]
              const code = weatherData.daily.weather_code[index]

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-purple-950/30 to-red-950/20 hover:from-purple-900/40 hover:to-red-900/30 transition-all border border-purple-500/20"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="min-w-[100px]">
                      <div className="font-semibold text-purple-200">{dayName}</div>
                      <div className="text-xs text-muted-foreground">{dateStr}</div>
                    </div>
                    {getWeatherIcon(code)}
                  </div>
                  <div className="flex items-center gap-4">
                    {precipProb > 0 && (
                      <Badge variant="outline" className="border-purple-500/30 text-purple-300">
                        <Droplets className="w-3 h-3 mr-1" />
                        {precipProb}%
                      </Badge>
                    )}
                    <div className="flex gap-3 text-sm min-w-[100px] justify-end">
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
  )
}

export default ForecastPage

