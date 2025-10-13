import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Home, Brain, Radar, Calendar, AlertTriangle, Layers, Menu, X, MapPin, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import './App.css'

// Import page components
import HomePage from './pages/HomePage.jsx'
import AIInsightsPage from './pages/AIInsightsPage.jsx'
import LiveRadarPage from './pages/LiveRadarPage.jsx'
import ForecastPage from './pages/ForecastPage.jsx'
import AlertsPage from './pages/AlertsPage.jsx'
import Atmosphere3DPage from './pages/Atmosphere3DPage.jsx'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [location, setLocation] = useState('London')
  const [searchInput, setSearchInput] = useState('')
  const [weatherData, setWeatherData] = useState(null)
  const [loading, setLoading] = useState(true)

  const pages = [
    { id: 'home', name: 'Home', icon: Home, component: HomePage },
    { id: 'ai-insights', name: 'AI Insights', icon: Brain, component: AIInsightsPage },
    { id: 'live-radar', name: 'Live Radar', icon: Radar, component: LiveRadarPage },
    { id: 'forecast', name: 'Forecast', icon: Calendar, component: ForecastPage },
    { id: 'alerts', name: 'Alerts', icon: AlertTriangle, component: AlertsPage },
    { id: '3d-atmosphere', name: '3D Atmosphere', icon: Layers, component: Atmosphere3DPage }
  ]

  const CurrentPageComponent = pages.find(p => p.id === currentPage)?.component || HomePage

  // Fetch weather data
  const fetchWeather = async (city) => {
    setLoading(true)
    try {
      // Geocoding
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      )
      const geoData = await geoResponse.json()
      
      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('Location not found')
      }

      const { latitude, longitude, name, country } = geoData.results[0]

      // Weather data with comprehensive parameters
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,rain,showers,snowfall,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,daylight_duration,sunshine_duration,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&timezone=auto&forecast_days=14`
      )
      const weather = await weatherResponse.json()

      setWeatherData({
        location: `${name}, ${country}`,
        latitude,
        longitude,
        current: weather.current,
        hourly: weather.hourly,
        daily: weather.daily,
        timezone: weather.timezone
      })
    } catch (error) {
      console.error('Error fetching weather:', error)
      setWeatherData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather(location)
  }, [location])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchInput.trim()) {
      setLocation(searchInput.trim())
      setSearchInput('')
      setMenuOpen(false)
    }
  }

  const navigateTo = (pageId) => {
    setCurrentPage(pageId)
    setMenuOpen(false)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-purple-900 to-red-950"></div>
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%'],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(120, 0, 255, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 0, 100, 0.3) 0%, transparent 50%)',
            backgroundSize: '100% 100%',
          }}
        />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-purple-500/30">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2"
            >
              <div className="relative">
                <motion.div
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-red-500 p-0.5"
                >
                  <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                  </div>
                </motion.div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">
                  Aether
                </h1>
                <p className="text-[10px] text-muted-foreground">by NeoDalsi AI</p>
              </div>
            </motion.div>

            {/* Search - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search location..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="pl-10 bg-card/50 border-purple-500/30"
                />
              </div>
              <Button type="submit" size="icon" className="bg-gradient-to-r from-purple-600 to-red-600 hover:from-purple-700 hover:to-red-700">
                <Search className="w-4 h-4" />
              </Button>
            </form>

            {/* Quick Menu Button */}
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMenuOpen(!menuOpen)}
              className="border-purple-500/30 hover:bg-purple-500/20"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Search - Mobile */}
          <form onSubmit={handleSearch} className="md:hidden flex gap-2 mt-3">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search location..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-10 bg-card/50 border-purple-500/30"
              />
            </div>
            <Button type="submit" size="icon" className="bg-gradient-to-r from-purple-600 to-red-600">
              <Search className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </header>

      {/* Quick Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-card border-l border-purple-500/30 z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Quick Menu</h2>
                  <Button variant="ghost" size="icon" onClick={() => setMenuOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="space-y-2">
                  {pages.map((page, index) => {
                    const Icon = page.icon
                    const isActive = currentPage === page.id
                    
                    return (
                      <motion.button
                        key={page.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => navigateTo(page.id)}
                        className={`w-full flex items-center gap-3 p-4 rounded-lg transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-600 to-red-600 text-white shadow-lg shadow-purple-500/50'
                            : 'bg-card hover:bg-purple-500/10 border border-purple-500/20'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{page.name}</span>
                        {isActive && (
                          <motion.div
                            layoutId="activeIndicator"
                            className="ml-auto w-2 h-2 rounded-full bg-white"
                          />
                        )}
                      </motion.button>
                    )
                  })}
                </div>

                {/* Footer in menu */}
                <div className="mt-8 pt-6 border-t border-purple-500/20">
                  <p className="text-sm text-center text-muted-foreground">
                    Powered by <span className="text-purple-400 font-semibold">NeoDalsi AI</span>
                  </p>
                  <p className="text-xs text-center text-muted-foreground mt-1">
                    <a href="https://www.neodalsi.com" target="_blank" rel="noopener noreferrer" className="hover:text-purple-400 transition-colors">
                      www.neodalsi.com
                    </a>
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Page Content with Animations */}
      <main className="container mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <CurrentPageComponent 
              weatherData={weatherData} 
              loading={loading}
              location={location}
            />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App

