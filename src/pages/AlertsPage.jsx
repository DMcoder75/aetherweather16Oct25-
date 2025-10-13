import { motion } from 'framer-motion'
import { AlertTriangle, Bell, Zap, Wind, Thermometer, CloudRain } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'

function AlertsPage({ weatherData, loading, location }) {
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

  // Generate alerts based on weather conditions
  const alerts = []
  const { current, daily, hourly } = weatherData

  // Temperature alerts
  if (current.temperature_2m > 35) {
    alerts.push({
      type: 'severe',
      icon: <Thermometer className="w-5 h-5" />,
      title: 'Extreme Heat Warning',
      description: `Temperature is ${current.temperature_2m.toFixed(1)}°C. Heat index feels like ${current.apparent_temperature.toFixed(1)}°C. Stay hydrated and avoid outdoor activities during peak hours.`,
      time: 'Now'
    })
  } else if (current.temperature_2m < 0) {
    alerts.push({
      type: 'severe',
      icon: <Thermometer className="w-5 h-5" />,
      title: 'Freezing Temperature Alert',
      description: `Temperature has dropped to ${current.temperature_2m.toFixed(1)}°C. Risk of ice formation on roads and surfaces. Dress warmly and drive carefully.`,
      time: 'Now'
    })
  }

  // Wind alerts
  if (current.wind_speed_10m > 40 || current.wind_gusts_10m > 60) {
    alerts.push({
      type: 'moderate',
      icon: <Wind className="w-5 h-5" />,
      title: 'Strong Wind Advisory',
      description: `Wind speeds reaching ${current.wind_speed_10m.toFixed(1)} km/h with gusts up to ${current.wind_gusts_10m.toFixed(1)} km/h. Secure loose objects and be cautious outdoors.`,
      time: 'Now'
    })
  }

  // Precipitation alerts
  if (current.precipitation > 5) {
    alerts.push({
      type: 'moderate',
      icon: <CloudRain className="w-5 h-5" />,
      title: 'Heavy Precipitation Alert',
      description: `Currently experiencing ${current.precipitation}mm of precipitation. Reduced visibility and wet road conditions. Drive carefully and allow extra travel time.`,
      time: 'Now'
    })
  }

  // Check for rapid changes in next 24 hours
  for (let i = 1; i < Math.min(24, hourly.temperature_2m.length); i++) {
    const tempChange = Math.abs(hourly.temperature_2m[i] - hourly.temperature_2m[i - 1])
    if (tempChange > 8) {
      alerts.push({
        type: 'normal',
        icon: <Zap className="w-5 h-5" />,
        title: 'Rapid Temperature Change',
        description: `Temperature will ${hourly.temperature_2m[i] > hourly.temperature_2m[i - 1] ? 'rise' : 'drop'} by ${tempChange.toFixed(1)}°C around ${new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
        time: new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      })
      break
    }
  }

  // UV Index alert
  if (daily.uv_index_max[0] > 8) {
    alerts.push({
      type: 'moderate',
      icon: <AlertTriangle className="w-5 h-5" />,
      title: 'High UV Index',
      description: `UV index will reach ${daily.uv_index_max[0].toFixed(1)} today. Use sunscreen (SPF 30+), wear protective clothing, and seek shade during peak hours (10 AM - 4 PM).`,
      time: 'Today'
    })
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
          <Bell className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-red-400 bg-clip-text text-transparent">
            Weather Alerts
          </h1>
          <p className="text-sm text-muted-foreground">{location}</p>
        </div>
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-red-500/30 bg-gradient-to-br from-card to-red-950/20">
          <CardContent className="p-4">
            <div className="text-3xl font-bold text-red-300">
              {alerts.filter(a => a.type === 'severe').length}
            </div>
            <div className="text-sm text-muted-foreground">Severe Alerts</div>
          </CardContent>
        </Card>
        <Card className="border-purple-500/30 bg-gradient-to-br from-card to-purple-950/20">
          <CardContent className="p-4">
            <div className="text-3xl font-bold text-purple-300">
              {alerts.filter(a => a.type === 'moderate').length}
            </div>
            <div className="text-sm text-muted-foreground">Moderate Alerts</div>
          </CardContent>
        </Card>
        <Card className="border-purple-500/30 bg-gradient-to-br from-card to-purple-950/20">
          <CardContent className="p-4">
            <div className="text-3xl font-bold text-purple-300">
              {alerts.length}
            </div>
            <div className="text-sm text-muted-foreground">Total Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Alerts */}
      <Card className="border-purple-500/30">
        <CardHeader>
          <CardTitle>Active Alerts</CardTitle>
          <CardDescription>Current weather warnings and advisories</CardDescription>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">✨</div>
              <p className="text-lg font-semibold text-purple-200">No Active Alerts</p>
              <p className="text-sm text-muted-foreground mt-1">Weather conditions are favorable</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border ${
                    alert.type === 'severe'
                      ? 'bg-gradient-to-r from-red-950/50 to-red-900/30 border-red-500/30'
                      : alert.type === 'moderate'
                      ? 'bg-gradient-to-r from-purple-950/50 to-purple-900/30 border-purple-500/30'
                      : 'bg-gradient-to-r from-purple-950/30 to-red-950/20 border-purple-500/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      alert.type === 'severe'
                        ? 'bg-red-500/20 text-red-300'
                        : 'bg-purple-500/20 text-purple-300'
                    }`}>
                      {alert.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-purple-100">{alert.title}</h3>
                        <Badge variant="outline" className={`text-xs ${
                          alert.type === 'severe'
                            ? 'border-red-500/30 text-red-300'
                            : 'border-purple-500/30 text-purple-300'
                        }`}>
                          {alert.time}
                        </Badge>
                      </div>
                      <p className="text-sm text-purple-100 leading-relaxed">{alert.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default AlertsPage

