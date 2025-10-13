/**
 * Supabase Client Configuration
 * Handles database connections and authentication
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://fwexsafsqbviqlbdixxo.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ3ZXhzYWZzcWJ2aXFsYmRpeHhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzMDI4ODEsImV4cCI6MjA3NTg3ODg4MX0.QstrR01doekHl2YK3EI-dVjMP49wWkjsDhUklsG_Wdk'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

/**
 * Authentication functions
 */

export async function signUp(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName
      }
    }
  })
  return { data, error }
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  return { user, error }
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  return { session, error }
}

/**
 * User profile functions
 */

export async function getUserProfile(userId) {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .single()
  return { data, error }
}

export async function updateUserProfile(userId, updates) {
  const { data, error } = await supabase
    .from('user_profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()
  return { data, error }
}

/**
 * Saved locations functions
 */

export async function getSavedLocations(userId) {
  const { data, error } = await supabase
    .from('saved_locations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  return { data, error }
}

export async function saveLocation(userId, location) {
  const { data, error } = await supabase
    .from('saved_locations')
    .insert({
      user_id: userId,
      location_name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      country: location.country,
      is_default: location.isDefault || false
    })
    .select()
    .single()
  return { data, error }
}

export async function deleteLocation(locationId) {
  const { error } = await supabase
    .from('saved_locations')
    .delete()
    .eq('id', locationId)
  return { error }
}

export async function setDefaultLocation(userId, locationId) {
  // First, unset all defaults for this user
  await supabase
    .from('saved_locations')
    .update({ is_default: false })
    .eq('user_id', userId)
  
  // Then set the new default
  const { data, error } = await supabase
    .from('saved_locations')
    .update({ is_default: true })
    .eq('id', locationId)
    .select()
    .single()
  return { data, error }
}

/**
 * Weather events functions
 */

export async function saveWeatherEvents(userId, location, events) {
  const eventsToInsert = events.map(event => ({
    user_id: userId,
    location_name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    event_type: event.type,
    event_day: event.day,
    event_date: event.date,
    probability: event.probability,
    severity: event.severity,
    description: event.description,
    details: event.details
  }))
  
  const { data, error } = await supabase
    .from('weather_events')
    .insert(eventsToInsert)
    .select()
  return { data, error }
}

export async function getActiveWeatherEvents(userId, locationName) {
  const { data, error } = await supabase
    .from('weather_events')
    .select('*')
    .eq('user_id', userId)
    .eq('location_name', locationName)
    .eq('is_active', true)
    .gte('event_date', new Date().toISOString().split('T')[0])
    .order('event_date', { ascending: true })
  return { data, error }
}

export async function deactivateWeatherEvent(eventId) {
  const { data, error } = await supabase
    .from('weather_events')
    .update({ is_active: false })
    .eq('id', eventId)
    .select()
    .single()
  return { data, error }
}

/**
 * AI insights functions
 */

export async function saveAIInsight(userId, location, insightType, insightText, weatherData, aiModel = 'dalsi-ai') {
  const { data, error } = await supabase
    .from('ai_insights')
    .insert({
      user_id: userId,
      location_name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      insight_type: insightType,
      insight_text: insightText,
      weather_data: weatherData,
      ai_model: aiModel
    })
    .select()
    .single()
  return { data, error }
}

export async function getAIInsights(userId, locationName, limit = 10) {
  const { data, error } = await supabase
    .from('ai_insights')
    .select('*')
    .eq('user_id', userId)
    .eq('location_name', locationName)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

/**
 * Weather cache functions
 */

export async function getWeatherCache(latitude, longitude) {
  const { data, error } = await supabase
    .from('weather_cache')
    .select('*')
    .eq('latitude', latitude)
    .eq('longitude', longitude)
    .gt('expires_at', new Date().toISOString())
    .single()
  return { data, error }
}

export async function saveWeatherCache(locationName, latitude, longitude, weatherData) {
  const expiresAt = new Date()
  expiresAt.setMinutes(expiresAt.getMinutes() + 30)
  
  const { data, error } = await supabase
    .from('weather_cache')
    .upsert({
      location_name: locationName,
      latitude,
      longitude,
      weather_data: weatherData,
      fetched_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString()
    }, {
      onConflict: 'latitude,longitude'
    })
    .select()
    .single()
  return { data, error }
}

/**
 * User activity tracking
 */

export async function logUserActivity(userId, activityType, locationName = null, metadata = null) {
  const { data, error } = await supabase
    .from('user_activity')
    .insert({
      user_id: userId,
      activity_type: activityType,
      location_name: locationName,
      metadata
    })
    .select()
    .single()
  return { data, error }
}

export async function getUserActivity(userId, limit = 50) {
  const { data, error } = await supabase
    .from('user_activity')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  return { data, error }
}

