import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'

export default function SynopticChart({ type, data, width = 600, height = 400 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || !data) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    // Set canvas size
    canvas.width = width
    canvas.height = height
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height)
    
    // Draw based on chart type
    switch (type) {
      case 'pressure':
        drawPressureChart(ctx, data, width, height)
        break
      case 'wind':
        drawWindChart(ctx, data, width, height)
        break
      case 'temperature':
        drawTemperatureChart(ctx, data, width, height)
        break
      case 'humidity':
        drawHumidityChart(ctx, data, width, height)
        break
      case 'precipitation':
        drawPrecipitationChart(ctx, data, width, height)
        break
      default:
        break
    }
  }, [type, data, width, height])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative rounded-lg overflow-hidden border border-purple-500/20 bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900"
    >
      <canvas
        ref={canvasRef}
        className="w-full h-auto"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </motion.div>
  )
}

// Pressure System Chart - Isobars and pressure systems
function drawPressureChart(ctx, data, width, height) {
  const centerX = width / 2
  const centerY = height / 2
  const pressure = data.current
  
  // Background gradient
  const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) / 2)
  bgGradient.addColorStop(0, 'rgba(139, 92, 246, 0.1)')
  bgGradient.addColorStop(1, 'rgba(30, 27, 75, 0.3)')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw isobars (concentric circles representing pressure lines)
  const baseRadius = Math.min(width, height) * 0.15
  const pressureRange = [980, 1000, 1020, 1040]
  
  pressureRange.forEach((isobar, index) => {
    const radius = baseRadius + (index * 60)
    const opacity = pressure > isobar ? 0.6 : 0.3
    
    ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`
    ctx.lineWidth = pressure === isobar ? 3 : 1.5
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
    ctx.stroke()
    
    // Label
    ctx.fillStyle = `rgba(200, 200, 255, ${opacity})`
    ctx.font = '12px monospace'
    ctx.fillText(`${isobar} hPa`, centerX + radius - 50, centerY - 5)
  })
  
  // Draw pressure system indicator
  const systemRadius = 40
  ctx.fillStyle = pressure > 1020 ? 'rgba(34, 197, 94, 0.3)' : pressure < 1000 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(59, 130, 246, 0.3)'
  ctx.beginPath()
  ctx.arc(centerX, centerY, systemRadius, 0, Math.PI * 2)
  ctx.fill()
  
  // System label
  const systemLabel = pressure > 1020 ? 'H' : pressure < 1000 ? 'L' : 'N'
  ctx.fillStyle = pressure > 1020 ? '#22c55e' : pressure < 1000 ? '#ef4444' : '#3b82f6'
  ctx.font = 'bold 48px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(systemLabel, centerX, centerY)
  
  // Current pressure value
  ctx.font = 'bold 16px monospace'
  ctx.fillStyle = '#a78bfa'
  ctx.fillText(`${pressure.toFixed(1)} hPa`, centerX, centerY + 60)
  
  // Trend indicator
  const trend = data.trend || 'stable'
  const trendY = centerY + 85
  ctx.font = '14px monospace'
  ctx.fillStyle = '#94a3b8'
  ctx.fillText(trend.toUpperCase(), centerX, trendY)
}

// Wind Flow Chart - Wind barbs and direction
function drawWindChart(ctx, data, width, height) {
  const centerX = width / 2
  const centerY = height / 2
  
  // Background
  const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) / 2)
  bgGradient.addColorStop(0, 'rgba(6, 182, 212, 0.1)')
  bgGradient.addColorStop(1, 'rgba(30, 27, 75, 0.3)')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw wind direction circle
  const compassRadius = Math.min(width, height) * 0.3
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(centerX, centerY, compassRadius, 0, Math.PI * 2)
  ctx.stroke()
  
  // Draw cardinal directions
  const directions = ['N', 'E', 'S', 'W']
  const angles = [0, 90, 180, 270]
  
  ctx.fillStyle = '#94a3b8'
  ctx.font = 'bold 16px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  
  directions.forEach((dir, i) => {
    const angle = (angles[i] - 90) * Math.PI / 180
    const x = centerX + Math.cos(angle) * (compassRadius + 25)
    const y = centerY + Math.sin(angle) * (compassRadius + 25)
    ctx.fillText(dir, x, y)
  })
  
  // Draw wind direction arrow
  const windAngle = (data.direction - 90) * Math.PI / 180
  const arrowLength = compassRadius * 0.8
  
  ctx.strokeStyle = '#06b6d4'
  ctx.fillStyle = '#06b6d4'
  ctx.lineWidth = 4
  
  // Arrow shaft
  ctx.beginPath()
  ctx.moveTo(centerX, centerY)
  const arrowEndX = centerX + Math.cos(windAngle) * arrowLength
  const arrowEndY = centerY + Math.sin(windAngle) * arrowLength
  ctx.lineTo(arrowEndX, arrowEndY)
  ctx.stroke()
  
  // Arrow head
  const headLength = 20
  const headAngle = Math.PI / 6
  ctx.beginPath()
  ctx.moveTo(arrowEndX, arrowEndY)
  ctx.lineTo(
    arrowEndX - headLength * Math.cos(windAngle - headAngle),
    arrowEndY - headLength * Math.sin(windAngle - headAngle)
  )
  ctx.lineTo(
    arrowEndX - headLength * Math.cos(windAngle + headAngle),
    arrowEndY - headLength * Math.sin(windAngle + headAngle)
  )
  ctx.closePath()
  ctx.fill()
  
  // Wind speed rings
  const speedRings = [10, 20, 30]
  speedRings.forEach((speed, index) => {
    const radius = (compassRadius / 3) * (index + 1)
    const opacity = data.current > speed ? 0.6 : 0.2
    ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
    ctx.stroke()
  })
  
  // Wind speed text
  ctx.fillStyle = '#06b6d4'
  ctx.font = 'bold 24px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`${data.current.toFixed(1)} km/h`, centerX, height - 40)
  
  // Gusts indicator
  if (data.gusts) {
    ctx.font = '14px monospace'
    ctx.fillStyle = '#94a3b8'
    ctx.fillText(`Gusts: ${data.gusts.toFixed(1)} km/h`, centerX, height - 20)
  }
}

// Temperature Contour Chart
function drawTemperatureChart(ctx, data, width, height) {
  const centerX = width / 2
  const centerY = height / 2
  
  // Create temperature gradient background
  const tempGradient = ctx.createLinearGradient(0, 0, width, 0)
  if (data.current > 25) {
    tempGradient.addColorStop(0, 'rgba(239, 68, 68, 0.2)')
    tempGradient.addColorStop(1, 'rgba(251, 146, 60, 0.2)')
  } else if (data.current > 15) {
    tempGradient.addColorStop(0, 'rgba(251, 146, 60, 0.2)')
    tempGradient.addColorStop(1, 'rgba(250, 204, 21, 0.2)')
  } else if (data.current > 5) {
    tempGradient.addColorStop(0, 'rgba(34, 197, 94, 0.2)')
    tempGradient.addColorStop(1, 'rgba(59, 130, 246, 0.2)')
  } else {
    tempGradient.addColorStop(0, 'rgba(59, 130, 246, 0.2)')
    tempGradient.addColorStop(1, 'rgba(147, 197, 253, 0.2)')
  }
  ctx.fillStyle = tempGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw temperature zones
  const zones = [
    { temp: data.min, label: 'MIN', color: '#3b82f6', y: height * 0.75 },
    { temp: data.avg, label: 'AVG', color: '#8b5cf6', y: height * 0.5 },
    { temp: data.max, label: 'MAX', color: '#ef4444', y: height * 0.25 }
  ]
  
  zones.forEach((zone, index) => {
    const barWidth = width * 0.7
    const barHeight = 40
    const x = (width - barWidth) / 2
    
    // Bar background
    ctx.fillStyle = 'rgba(30, 27, 75, 0.5)'
    ctx.fillRect(x, zone.y - barHeight / 2, barWidth, barHeight)
    
    // Temperature bar
    const tempPercentage = ((zone.temp - data.min) / (data.max - data.min)) * 100
    const fillWidth = (barWidth * tempPercentage) / 100
    
    const barGradient = ctx.createLinearGradient(x, 0, x + barWidth, 0)
    barGradient.addColorStop(0, zone.color + '40')
    barGradient.addColorStop(1, zone.color)
    ctx.fillStyle = barGradient
    ctx.fillRect(x, zone.y - barHeight / 2, fillWidth, barHeight)
    
    // Border
    ctx.strokeStyle = zone.color
    ctx.lineWidth = 2
    ctx.strokeRect(x, zone.y - barHeight / 2, barWidth, barHeight)
    
    // Label
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 14px monospace'
    ctx.textAlign = 'left'
    ctx.fillText(zone.label, x + 10, zone.y + 5)
    
    // Temperature value
    ctx.textAlign = 'right'
    ctx.fillText(`${zone.temp.toFixed(1)}°C`, x + barWidth - 10, zone.y + 5)
  })
  
  // Current temperature indicator
  ctx.fillStyle = '#a78bfa'
  ctx.font = 'bold 32px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`${data.current.toFixed(1)}°C`, centerX, height - 30)
}

// Humidity Distribution Chart
function drawHumidityChart(ctx, data, width, height) {
  const centerX = width / 2
  const centerY = height / 2
  
  // Background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
  bgGradient.addColorStop(0, 'rgba(59, 130, 246, 0.1)')
  bgGradient.addColorStop(1, 'rgba(6, 182, 212, 0.2)')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw humidity levels as water droplets
  const dropletCount = Math.floor(data.current / 10)
  const dropletSize = 30
  const spacing = 50
  const startX = centerX - (dropletCount * spacing) / 2
  
  for (let i = 0; i < dropletCount; i++) {
    const x = startX + i * spacing
    const y = centerY
    
    // Draw water droplet shape
    ctx.fillStyle = `rgba(59, 130, 246, ${0.3 + (i / dropletCount) * 0.5})`
    ctx.beginPath()
    ctx.arc(x, y, dropletSize / 2, Math.PI, 0, false)
    ctx.lineTo(x, y - dropletSize)
    ctx.closePath()
    ctx.fill()
    
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 2
    ctx.stroke()
  }
  
  // Humidity percentage
  ctx.fillStyle = '#3b82f6'
  ctx.font = 'bold 36px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`${data.current}%`, centerX, height - 50)
  
  // Humidity scale
  ctx.font = '14px monospace'
  ctx.fillStyle = '#94a3b8'
  const labels = ['Dry', 'Moderate', 'Humid', 'Very Humid']
  const ranges = [0, 30, 60, 80]
  
  ranges.forEach((range, i) => {
    const x = (width / (ranges.length + 1)) * (i + 1)
    const isActive = data.current >= range && (i === ranges.length - 1 || data.current < ranges[i + 1])
    ctx.fillStyle = isActive ? '#3b82f6' : '#64748b'
    ctx.fillText(labels[i], x, height - 20)
  })
}

// Precipitation Pattern Chart
function drawPrecipitationChart(ctx, data, width, height) {
  const centerX = width / 2
  const centerY = height / 2
  
  // Background
  const bgGradient = ctx.createLinearGradient(0, 0, 0, height)
  bgGradient.addColorStop(0, 'rgba(99, 102, 241, 0.1)')
  bgGradient.addColorStop(1, 'rgba(139, 92, 246, 0.2)')
  ctx.fillStyle = bgGradient
  ctx.fillRect(0, 0, width, height)
  
  // Draw rain drops animation pattern
  const dropCount = Math.min(Math.floor(data.total * 5), 50)
  
  for (let i = 0; i < dropCount; i++) {
    const x = (width / dropCount) * i + Math.random() * 20
    const y = (height / 3) + Math.random() * (height / 3)
    const length = 20 + Math.random() * 30
    
    const gradient = ctx.createLinearGradient(x, y, x, y + length)
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0)')
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.6)')
    
    ctx.strokeStyle = gradient
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x, y + length)
    ctx.stroke()
  }
  
  // Precipitation bar
  const barWidth = width * 0.7
  const barHeight = 50
  const barX = (width - barWidth) / 2
  const barY = height - 100
  
  ctx.fillStyle = 'rgba(30, 27, 75, 0.5)'
  ctx.fillRect(barX, barY, barWidth, barHeight)
  
  const fillWidth = Math.min((data.total / 50) * barWidth, barWidth)
  const precipGradient = ctx.createLinearGradient(barX, 0, barX + barWidth, 0)
  precipGradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)')
  precipGradient.addColorStop(1, 'rgba(139, 92, 246, 0.8)')
  ctx.fillStyle = precipGradient
  ctx.fillRect(barX, barY, fillWidth, barHeight)
  
  ctx.strokeStyle = '#6366f1'
  ctx.lineWidth = 2
  ctx.strokeRect(barX, barY, barWidth, barHeight)
  
  // Labels
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 16px monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`${data.total.toFixed(1)} mm`, centerX, barY + barHeight / 2 + 6)
  
  // Probability
  if (data.probability !== undefined) {
    ctx.font = '14px monospace'
    ctx.fillStyle = '#a78bfa'
    ctx.fillText(`Probability: ${data.probability}%`, centerX, height - 30)
  }
}

