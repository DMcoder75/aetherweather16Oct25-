import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceArea } from 'recharts';
import { Thermometer } from 'lucide-react';
import { isCriticalHourlyWeather } from '../lib/weatherAnalysis.js';

const HourlyTemperatureChart = ({ hourlyData, timezone }) => {
  if (!hourlyData || hourlyData.time.length === 0) {
    return null;
  }

  const now = new Date();
  const currentHour = now.getHours();

  const filteredData = [];
  const criticalAreas = [];
  let currentCriticalArea = null;

  for (let i = 0; i < hourlyData.time.length; i++) {
    const date = new Date(hourlyData.time[i]);
    const hour = date.getHours();

    if (date.getDate() === now.getDate() && hour >= currentHour) {
      const hourData = {
        time: date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: false }),
        temperature: hourlyData.temperature_2m[i],
        weather_code: hourlyData.weather_code[i],
        precipitation_probability: hourlyData.precipitation_probability[i],
        wind_speed_10m: hourlyData.wind_speed_10m[i],
      };
      filteredData.push(hourData);

      if (isCriticalHourlyWeather(hourData)) {
        if (!currentCriticalArea) {
          currentCriticalArea = { x1: hourData.time, x2: hourData.time };
        }
        currentCriticalArea.x2 = hourData.time;
      } else {
        if (currentCriticalArea) {
          criticalAreas.push(currentCriticalArea);
          currentCriticalArea = null;
        }
      }
    }
  }

  if (currentCriticalArea) {
    criticalAreas.push(currentCriticalArea);
  }

  if (filteredData.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="border-primary/30 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-primary" />
            <CardTitle>Hourly Temperature Today</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={filteredData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.55 0.20 300 / 0.2)" />
              <XAxis dataKey="time" stroke="oklch(0.55 0.20 300 / 0.5)" style={{ fontSize: '10px' }} />
              <YAxis stroke="oklch(0.55 0.20 300 / 0.5)" style={{ fontSize: '10px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'oklch(0.18 0.06 300 / 0.9)',
                  border: '1px solid oklch(0.55 0.20 300 / 0.3)',
                  borderRadius: '8px',
                }}
                itemStyle={{ color: 'oklch(0.98 0.01 300)' }}
                labelStyle={{ color: 'oklch(0.98 0.01 300)' }}
              />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="oklch(0.55 0.20 300)"
                strokeWidth={2}
                dot={{ fill: 'oklch(0.55 0.20 300)' }}
                activeDot={{ r: 6, fill: 'oklch(0.98 0.01 300)', stroke: 'oklch(0.55 0.20 300)', strokeWidth: 2 }}
                name="Temperature"
              />
              {criticalAreas.map((area, index) => (
                <ReferenceArea
                  key={index}
                  x1={area.x1}
                  x2={area.x2}
                  stroke="oklch(0.8 0.25 90 / 0.6)" // Neon Red
                  fill="oklch(0.8 0.25 90 / 0.2)" // Neon Red Fill
                  ifOverflow="visible"
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default HourlyTemperatureChart;

