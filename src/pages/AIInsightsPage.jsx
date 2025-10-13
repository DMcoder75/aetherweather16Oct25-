import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Brain, Sparkles, TrendingUp, AlertTriangle, Loader2, Zap, Thermometer, Droplets, Wind, Cloud } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { dalsiaiGenerateText } from '../lib/dalsiApi.js'

function AIInsightsPage({ weatherData, loading, location }) {
  const [aiInsight, setAiInsight] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [detailedAnalysis, setDetailedAnalysis] = useState('')
  const [rapidChanges, setRapidChanges] = useState([])
  const [hourlyTrendData, setHourlyTrendData] = useState([])

  useEffect(() => {
    if (weatherData) {
      generateQuickInsight()
      detectRapidChanges()
      prepareHourlyTrendData()
    }
  }, [weatherData])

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
          description: `Rapid ${hourly.temperature_2m[i] > hourly.temperature_2m[i - 1] ? 'rise' : 'drop'} of ${tempChange.toFixed(1)}°C`,
          severity: tempChange > 10 ? 'severe' : 'moderate',
          severityValue: tempChange > 10 ? 2 : 1,
          time: new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        })
      }

      if (precipChange > 30) {
        changes.push({
          hour: i,
          type: 'precipitation',
          description: `Precipitation probability ${hourly.precipitation_probability[i] > hourly.precipitation_probability[i - 1] ? 'increasing' : 'decreasing'} by ${precipChange}%`,
          severity: hourly.precipitation_probability[i] > 70 ? 'moderate' : 'normal',
          severityValue: hourly.precipitation_probability[i] > 70 ? 1 : 0,
          time: new Date(hourly.time[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        })
      }
    }

    setRapidChanges(changes.slice(0, 5))
  }

  const prepareHourlyTrendData = () => {
    if (!weatherData) return
    const { hourly } = weatherData
    const data = hourly.time.slice(0, 24).map((time, index) => ({
      name: new Date(time).toLocaleTimeString('en-US', { hour: '2-digit' }),
      Temperature: hourly.temperature_2m[index],
      Precipitation: hourly.precipitation_probability[index],
      WindSpeed: hourly.wind_speed_10m[index],
      CloudCover: hourly.cloud_cover[index]
    }))
    setHourlyTrendData(data)
  }

  const generateDetailedAnalysis = async () => {
    if (!weatherData) return

    setAiLoading(true)
    setDetailedAnalysis('')

    const { current, daily, hourly } = weatherData
    
    const prompt = `Analyze the following weather data for ${location} and provide detailed meteorological insights:

Current Conditions:
- Temperature: ${current.temperature_2m}°C (feels like ${current.apparent_temperature}°C)
- Humidity: ${current.relative_humidity_2m}%
- Wind: ${current.wind_speed_10m} km/h from ${current.wind_direction_10m}°
- Pressure: ${current.pressure_msl} hPa
- Cloud Cover: ${current.cloud_cover}%
- Precipitation: ${current.precipitation}mm

Next 24 Hours Trend:
- Temperature range: ${Math.min(...hourly.temperature_2m.slice(0, 24))}°C to ${Math.max(...hourly.temperature_2m.slice(0, 24))}°C
- Max precipitation probability: ${Math.max(...hourly.precipitation_probability.slice(0, 24))}%
- Max UV index: ${daily.uv_index_max[0]}

Provide:
1. Detailed atmospheric analysis
2. Impact on daily activities
3. Health and safety recommendations
4. What to expect in the next 24-48 hours`

    try {
      const response = await dalsiaiGenerateText(prompt, 400)
      if (response && response.response) {
        setDetailedAnalysis(response.response)
      } else {
        setDetailedAnalysis('Unable to generate detailed analysis at this time. Please try again.')
      }
    } catch (error) {
      console.error('Error generating AI analysis:', error)
      setDetailedAnalysis('Error connecting to AI service. Please check your connection and try again.')
    } finally {
      setAiLoading(false)
    }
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
          <CardDescription>Please search for a location first</CardDescription>
        </CardHeader>
      </Card>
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
        <div className="p-3 rounded-lg bg-primary/80">
          <Brain className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-primary">
            AI Weather Insights
          </h1>
          <p className="text-sm text-muted-foreground">Powered by DalSi AI</p>
        </div>
      </div>

      {/* Quick AI Insight */}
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

      {/* Hourly Trends Visualization */}
      {hourlyTrendData.length > 0 && (
        <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <CardTitle>Next 24-Hour Trends</CardTitle>
            </div>
            <CardDescription>Temperature, Precipitation, Wind, and Cloud Cover</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={hourlyTrendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-rgb-02)" />
                <XAxis dataKey="name" stroke="var(--primary-rgb-05)" style={{ fontSize: '10px' }} />
                <YAxis yAxisId="left" stroke="var(--primary-rgb-05)" style={{ fontSize: '10px' }} label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft', fill: 'var(--primary-rgb-07)' }} />
                <YAxis yAxisId="right" orientation="right" stroke="var(--accent-rgb-05)" style={{ fontSize: '10px' }} label={{ value: 'Precip (%)', angle: 90, position: 'insideRight', fill: 'var(--accent-rgb-07)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--card-background-rgb-09)', border: '1px solid var(--primary-rgb-03)', borderRadius: '8px' }} />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="Temperature" stroke="var(--primary)" strokeWidth={2} dot={{ fill: 'var(--primary)' }} activeDot={{ r: 8 }} />
                <Line yAxisId="right" type="monotone" dataKey="Precipitation" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)' }} activeDot={{ r: 8 }} />
                <Line yAxisId="left" type="monotone" dataKey="WindSpeed" stroke="var(--muted-foreground)" strokeWidth={1} dot={false} name="Wind (km/h)" />
                <Line yAxisId="left" type="monotone" dataKey="CloudCover" stroke="var(--foreground-rgb-05)" strokeWidth={1} dot={false} name="Cloud Cover (%)" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Rapid Weather Changes */}
      {rapidChanges.length > 0 && (
        <Card className="border-accent/50 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" />
              <CardTitle>Rapid Weather Changes Detected</CardTitle>
            </div>
            <CardDescription>Significant changes expected in the next 24 hours</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={rapidChanges} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--primary-rgb-02)" />
                <XAxis dataKey="time" stroke="var(--primary-rgb-05)" style={{ fontSize: '10px' }} />
                <YAxis stroke="var(--primary-rgb-05)" style={{ fontSize: '10px' }} label={{ value: 'Severity', angle: -90, position: 'insideLeft', fill: 'var(--primary-rgb-07)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--card-background-rgb-09)', border: '1px solid var(--primary-rgb-03)', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="severityValue" fill="var(--accent)" name="Severity" />
              </BarChart>
            </ResponsiveContainer>
            <div className="space-y-3 mt-4">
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
      )}

      {/* Detailed AI Analysis */}
      <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" />
                <CardTitle>Deep Weather Analysis</CardTitle>
              </div>
              <CardDescription>Get comprehensive AI-powered meteorological insights</CardDescription>
            </div>
            <Button
              onClick={generateDetailedAnalysis}
              disabled={aiLoading}
              className="bg-primary hover:bg-primary/80"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Analysis
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        {detailedAnalysis && (
          <CardContent>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-lg bg-background/50 border border-primary/20"
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                {detailedAnalysis}
              </p>
            </motion.div>
          </CardContent>
        )}
      </Card>
    </motion.div>
  )
}

export default AIInsightsPage

