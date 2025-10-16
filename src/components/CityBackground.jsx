import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Firebase Storage URLs for 51 major cities
const FIREBASE_CITY_IMAGES = {
  "Amsterdam": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Famsterdam.jpg?alt=media",
  "Athens": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fathens.jpg?alt=media",
  "Auckland": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fauckland.jpg?alt=media",
  "Bangkok": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbangkok.jpg?alt=media",
  "Barcelona": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbarcelona.jpg?alt=media",
  "Beijing": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbeijing.jpg?alt=media",
  "Berlin": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fberlin.jpg?alt=media",
  "Bogota": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbogota.jpg?alt=media",
  "Boston": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fboston.jpg?alt=media",
  "Budapest": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbudapest.jpg?alt=media",
  "Buenos Aires": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fbuenos-aires.jpg?alt=media",
  "Cairo": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fcairo.jpg?alt=media",
  "Cape Town": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fcape-town.jpg?alt=media",
  "Chicago": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fchicago.jpg?alt=media",
  "Copenhagen": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fcopenhagen.jpg?alt=media",
  "Delhi": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fdelhi.jpg?alt=media",
  "Dubai": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fdubai.jpg?alt=media",
  "Hong Kong": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fhong-kong.jpg?alt=media",
  "Istanbul": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fistanbul.jpg?alt=media",
  "Las Vegas": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Flas-vegas.jpg?alt=media",
  "Lima": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Flima.jpg?alt=media",
  "Lisbon": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Flisbon.jpg?alt=media",
  "London": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Flondon.jpg?alt=media",
  "Los Angeles": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Flos-angeles.jpg?alt=media",
  "Madrid": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmadrid.jpg?alt=media",
  "Melbourne": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmelbourne.jpg?alt=media",
  "Mexico City": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmexico-city.jpg?alt=media",
  "Miami": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmiami.jpg?alt=media",
  "Moscow": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmoscow.jpg?alt=media",
  "Mumbai": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fmumbai.jpg?alt=media",
  "New York": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fnew-york.jpg?alt=media",
  "Oslo": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Foslo.jpg?alt=media",
  "Paris": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fparis.jpg?alt=media",
  "Prague": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fprague.jpg?alt=media",
  "Rio De Janeiro": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Frio-de-janeiro.jpg?alt=media",
  "Rome": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Frome.jpg?alt=media",
  "San Francisco": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fsan-francisco.jpg?alt=media",
  "Santiago": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fsantiago.jpg?alt=media",
  "Sao Paulo": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fsao-paulo.jpg?alt=media",
  "Seattle": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fseattle.jpg?alt=media",
  "Seoul": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fseoul.jpg?alt=media",
  "Shanghai": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fshanghai.jpg?alt=media",
  "Singapore": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fsingapore.jpg?alt=media",
  "Stockholm": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fstockholm.jpg?alt=media",
  "Sydney": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fsydney.jpg?alt=media",
  "Tokyo": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Ftokyo.jpg?alt=media",
  "Toronto": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Ftoronto.jpg?alt=media",
  "Vancouver": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fvancouver.jpg?alt=media",
  "Vienna": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fvienna.jpg?alt=media",
  "Warsaw": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fwarsaw.jpg?alt=media",
  "Washington Dc": "https://firebasestorage.googleapis.com/v0/b/aetherweathercomapp.firebasestorage.app/o/city-backgrounds%2Fwashington-dc.jpg?alt=media"
}

// Fallback: Generic city image
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920&q=80'

// Fallback service: Fetch city image from Unsplash on-the-fly
async function fetchCityImageFromUnsplash(cityName) {
  try {
    // Use Unsplash Source API for random city images
    const url = `https://source.unsplash.com/1920x1080/?${encodeURIComponent(cityName)},cityscape,skyline`
    return url
  } catch (error) {
    console.warn(`Failed to fetch image for ${cityName}:`, error)
    return DEFAULT_IMAGE
  }
}

export default function CityBackground({ location, className = '' }) {
  const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadCityImage() {
      if (!location) {
        setImageUrl(DEFAULT_IMAGE)
        return
      }

      // Extract city name from "City, Country" format
      const cityName = location.split(',')[0].trim()
      
      setIsLoading(true)

      // Try Firebase Storage first
      let imageSource = FIREBASE_CITY_IMAGES[cityName]
      
      // If not in Firebase, use Unsplash fallback
      if (!imageSource) {
        console.log(`City "${cityName}" not in Firebase Storage, using Unsplash fallback`)
        imageSource = await fetchCityImageFromUnsplash(cityName)
      }
      
      // Preload image
      const img = new Image()
      img.src = imageSource
      img.onload = () => {
        setImageUrl(imageSource)
        setIsLoading(false)
      }
      img.onerror = () => {
        setImageUrl(DEFAULT_IMAGE)
        setIsLoading(false)
      }
    }

    loadCityImage()
  }, [location])

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={imageUrl}
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoading ? 0 : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
        className={`absolute inset-0 ${className}`}
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Gradient overlays for text readability while keeping city visible */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/20 to-background/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-background/40" />
      </motion.div>
    </AnimatePresence>
  )
}

