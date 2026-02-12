import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import EventCard from '../components/EventCard';
import { supabase } from '../services/supabaseClient';

const GuestDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [wedding, setWedding] = useState(null);
  const [guestData, setGuestData] = useState(null);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchGuestData();
  }, []);

  const fetchGuestData = async () => {
    try {
      setLoading(true);
      const { data: guest } = await supabase
        .from('guests')
        .select('*')
        .eq('email', user.email)
        .single();

      if (guest) {
        setGuestData(guest);
        const [weddingRes, eventsRes] = await Promise.all([
          supabase.from('weddings').select('*').eq('id', guest.wedding_id).single(),
          supabase.from('events').select('*').eq('wedding_id', guest.wedding_id).order('datetime'),
        ]);
        setWedding(weddingRes.data);
        setEvents(eventsRes.data || []);
      }
    } catch (error) {
      console.error('Error fetching guest data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNextEvent = () => {
    const now = new Date();
    return events.find(event => new Date(event.datetime) > now);
  };

  const getTimeUntilEvent = (datetime) => {
    const now = new Date();
    const eventTime = new Date(datetime);
    const diffMs = eventTime - now;
    if (diffMs < 0) return 'Event started';
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  const nextEvent = getNextEvent();

  if (loading) {
    return (
      <DashboardLayout title="Guest Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-accent-main border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!guestData) {
    return (
      <DashboardLayout title="Guest Dashboard">
        <div className="glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-text-main mb-4">Guest Not Found</h2>
          <p className="text-text-muted">
            We couldn't find your guest information. Please contact the wedding organizer.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={wedding ? `${wedding.bride_name} & ${wedding.groom_name}'s Wedding` : 'Guest Dashboard'}>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="glass-card p-6 border-l-4 border-accent-main/30 bg-gradient-to-r from-maroon-soft/20 to-transparent">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2 font-display">
                Welcome, {guestData.name}!
              </h2>
              <p className="text-gray-700 font-medium">
                We're excited to have you join us for this special celebration
              </p>
              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                  {(guestData.relationship || '').replace('_', ' ')}
                </span>
                <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                  {guestData.side} side
                </span>
                <span className={`px-2 py-1 text-xs rounded-full border ${
                  guestData.rsvp_status === 'accepted' ? 'bg-green-100 text-green-700 border-green-200' :
                  guestData.rsvp_status === 'pending' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                  'bg-gray-100 text-gray-600 border-gray-200'
                }`}>
                  RSVP: {guestData.rsvp_status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Next Event Countdown */}
        {nextEvent && (
          <div className="glass-card p-6 bg-gradient-to-br from-maroon-soft/40 to-transparent border-l-4 border-accent-main">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1 font-medium">Next Event</p>
                <h3 className="text-2xl font-bold text-gray-900 mb-2 font-display">{nextEvent.name}</h3>
                <p className="text-gray-700 font-medium">{nextEvent.venue}</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-accent-main mb-1">
                  {getTimeUntilEvent(nextEvent.datetime)}
                </div>
                <p className="text-sm text-gray-600 font-medium">remaining</p>
              </div>
            </div>
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Accommodation */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Accommodation</h3>
                {guestData.accommodation_status === 'hotel_booked' ? (
                  <>
                    <p className="text-green-600 text-sm font-semibold mb-1">Hotel Booked</p>
                    <p className="text-gray-700 text-sm">{guestData.hotel_name} - Room {guestData.room_number}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Check-in: {guestData.checkin_date} | Check-out: {guestData.checkout_date}
                    </p>
                  </>
                ) : guestData.accommodation_status === 'staying_with_family' ? (
                  <p className="text-gray-700 text-sm font-medium">Staying with family</p>
                ) : guestData.accommodation_status === 'self_arranged' ? (
                  <p className="text-gray-700 text-sm font-medium">Self-arranged</p>
                ) : (
                  <p className="text-yellow-600 text-sm font-medium">Accommodation details pending</p>
                )}
              </div>
            </div>
          </div>

          {/* Travel */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${guestData.needs_travel ? 'bg-green-500/20' : 'bg-gray-500/20'}`}>
                <svg className={`w-6 h-6 ${guestData.needs_travel ? 'text-green-400' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Travel</h3>
                {guestData.needs_travel ? (
                  <>
                    <p className={`text-sm font-semibold mb-1 ${guestData.travel_booked ? 'text-green-600' : 'text-red-600'}`}>
                      {guestData.travel_booked ? 'Travel Booked' : 'Travel Not Booked Yet'}
                    </p>
                    {guestData.travel_details && (
                      <p className="text-gray-700 text-sm">{guestData.travel_details}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      {guestData.travel_mode} from {guestData.origin_city}
                    </p>
                    {guestData.arrival_date && (
                      <p className="text-xs text-gray-500">
                        Arriving: {guestData.arrival_date} at {guestData.arrival_time}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-700 text-sm font-medium">Local - no travel needed</p>
                )}
              </div>
            </div>
          </div>

          {/* Pickup */}
          {guestData.needs_pickup && (
            <div className="glass-card p-6">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-lg ${guestData.pickup_arranged ? 'bg-green-500/20' : 'bg-yellow-500/20'}`}>
                  <svg className={`w-6 h-6 ${guestData.pickup_arranged ? 'text-green-400' : 'text-yellow-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Airport/Station Pickup</h3>
                  {guestData.pickup_arranged ? (
                    <p className="text-green-600 text-sm font-semibold">Pickup Arranged</p>
                  ) : (
                    <p className="text-yellow-600 text-sm font-semibold">Pickup being arranged...</p>
                  )}
                  {guestData.pickup_location && (
                    <p className="text-xs text-gray-500 mt-1">Location: {guestData.pickup_location}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Dietary */}
          <div className="glass-card p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-500/20 rounded-lg">
                <svg className="w-6 h-6 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Your Preferences</h3>
                <p className="text-gray-700 text-sm">Diet: {(guestData.dietary_preference || 'veg').replace('_', ' ')}</p>
                {guestData.special_needs && (
                  <p className="text-xs text-yellow-600 mt-1">Note: {guestData.special_needs}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Event Schedule */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4 font-display">Event Schedule</h3>
          <div className="space-y-4">
            {events.map((event, index) => {
              const isPast = new Date(event.datetime) < new Date();
              const isAttending = guestData.events_attending?.includes(event.name);
              return (
                <div
                  key={event.id}
                  className={`glass-card p-5 border-l-2 ${isPast ? 'opacity-50 border-gray-300/30' : isAttending ? 'border-accent-main/40' : 'border-gray-200'}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-full ${isPast ? 'bg-gray-500/20' : 'bg-accent-main/20'} flex items-center justify-center`}>
                        <span className={`text-lg font-bold ${isPast ? 'text-gray-400' : 'text-accent-light'}`}>
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-gray-900 mb-1">
                          {event.name}
                        </h4>
                        <div className="flex flex-wrap gap-3 text-sm text-gray-700">
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(event.datetime).toLocaleString('en-IN', {
                              weekday: 'long', month: 'long', day: 'numeric',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </div>
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            {event.venue}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isAttending && !isPast && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">Attending</span>
                      )}
                      {isPast && (
                        <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs">Completed</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default GuestDashboard;
