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



/**
 * Guest User Conversation Functions
 */

// Save guest conversation message
export async function saveGuestConversation(fingerprint, role, content, weatherContext = null, sessionId = null) {
  const { data, error } = await supabase
    .from('guest_conversations')
    .insert({
      guest_fingerprint: fingerprint,
      guest_ip: null, // Can be populated server-side if needed
      session_id: sessionId,
      role,
      content,
      weather_context: weatherContext
    })
    .select()
    .single()

  if (error) {
    console.error('Error saving guest conversation:', error)
    return null
  }

  return data
}

// Get guest conversation history
export async function getGuestConversations(fingerprint, limit = 50) {
  const { data, error } = await supabase
    .from('guest_conversations')
    .select('*')
    .eq('guest_fingerprint', fingerprint)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Error fetching guest conversations:', error)
    return []
  }

  return data || []
}

// Get guest message count
export async function getGuestMessageCount(fingerprint) {
  const { data, error } = await supabase
    .from('guest_message_counts')
    .select('total_messages, is_blocked')
    .eq('guest_fingerprint', fingerprint)
    .single()

  if (error) {
    // If no record exists, return 0
    if (error.code === 'PGRST116') {
      return { total_messages: 0, is_blocked: false }
    }
    console.error('Error fetching guest message count:', error)
    return { total_messages: 0, is_blocked: false }
  }

  return data
}

// Increment guest message count
export async function incrementGuestMessageCount(fingerprint, ip = null) {
  const { data, error } = await supabase.rpc('increment_guest_message_count', {
    p_fingerprint: fingerprint,
    p_ip: ip
  })

  if (error) {
    console.error('Error incrementing guest message count:', error)
    return 0
  }

  return data
}

/**
 * Registered User Conversation Functions
 */

// Save registered user conversation message
export async function saveRegisteredUserConversation(userId, role, content, weatherContext = null) {
  const { data, error } = await supabase
    .from('registered_user_conversations')
    .insert({
      user_id: userId,
      role,
      content,
      weather_context: weatherContext
    })
    .select()
    .single()

  if (error) {
    console.error('Error saving registered user conversation:', error)
    return null
  }

  return data
}

// Get registered user conversation history
export async function getRegisteredUserConversations(userId, limit = 100) {
  const { data, error } = await supabase
    .from('registered_user_conversations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) {
    console.error('Error fetching registered user conversations:', error)
    return []
  }

  return data || []
}

// Get registered user message count
export async function getRegisteredUserMessageCount(userId) {
  const { data, error } = await supabase
    .from('registered_user_message_counts')
    .select('total_messages')
    .eq('user_id', userId)
    .single()

  if (error) {
    // If no record exists, return 0
    if (error.code === 'PGRST116') {
      return { total_messages: 0 }
    }
    console.error('Error fetching registered user message count:', error)
    return { total_messages: 0 }
  }

  return data
}

// Increment registered user message count
export async function incrementRegisteredUserMessageCount(userId) {
  const { data, error } = await supabase.rpc('increment_registered_user_message_count', {
    p_user_id: userId
  })

  if (error) {
    console.error('Error incrementing registered user message count:', error)
    return 0
  }

  return data
}

/**
 * Weather Notification History Functions
 */

// Check if notification already sent and acknowledged
export async function checkNotificationSent(locationName, weatherCondition, notificationDate, userId, guestFingerprint) {
  const { data, error } = await supabase.rpc('check_notification_sent', {
    p_location_name: locationName,
    p_weather_condition: weatherCondition,
    p_notification_date: notificationDate,
    p_user_id: userId,
    p_guest_fingerprint: guestFingerprint
  })

  if (error) {
    console.error('Error checking notification sent:', error)
    return false
  }

  return data
}

// Save notification history
export async function saveNotificationHistory(userId, guestFingerprint, locationName, weatherCondition, notificationDate, message) {
  const { data, error } = await supabase
    .from('weather_notification_history')
    .insert({
      user_id: userId,
      guest_fingerprint: guestFingerprint,
      location_name: locationName,
      weather_condition: weatherCondition,
      notification_date: notificationDate,
      notification_message: message
    })
    .select()
    .single()

  if (error) {
    // Ignore duplicate key errors (notification already exists)
    if (error.code === '23505') {
      console.log('Notification already recorded')
      return null
    }
    console.error('Error saving notification history:', error)
    return null
  }

  return data
}

// Acknowledge notification
export async function acknowledgeNotification(notificationId) {
  const { data, error } = await supabase
    .from('weather_notification_history')
    .update({
      is_acknowledged: true,
      acknowledged_at: new Date().toISOString()
    })
    .eq('id', notificationId)
    .select()
    .single()

  if (error) {
    console.error('Error acknowledging notification:', error)
    return null
  }

  return data
}

