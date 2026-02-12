import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layout/DashboardLayout';
import RiskMeter from '../components/RiskMeter';
import EventCard from '../components/EventCard';
import { supabase } from '../services/supabaseClient';

const VALID_TABS = ['overview', 'events', 'guests', 'vendors', 'travel', 'alerts'];

const AdminDashboard = () => {
  const { tab } = useParams();
  const navigate = useNavigate();
  const activeTab = VALID_TABS.includes(tab) ? tab : 'overview';
  const [loading, setLoading] = useState(true);
  const [linkCopied, setLinkCopied] = useState(false);
  const [wedding, setWedding] = useState(null);
  const [events, setEvents] = useState([]);
  const [guests, setGuests] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [transport, setTransport] = useState([]);
  const [weddingScore, setWeddingScore] = useState(82);
  const [guestFilter, setGuestFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorEventFilter, setVendorEventFilter] = useState('all');
  const [vendorStatusFilter, setVendorStatusFilter] = useState('all');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const { data: weddingData } = await supabase
        .from('weddings')
        .select('*')
        .limit(1)
        .single();

      if (weddingData) {
        setWedding(weddingData);
        const [eventsRes, guestsRes, vendorsRes, transportRes] = await Promise.all([
          supabase.from('events').select('*').eq('wedding_id', weddingData.id).order('datetime'),
          supabase.from('guests').select('*').eq('wedding_id', weddingData.id).order('name'),
          supabase.from('vendors').select('*').eq('wedding_id', weddingData.id).order('event_name, category'),
          supabase.from('transport').select('*').eq('wedding_id', weddingData.id).order('assigned_date, assigned_time'),
        ]);
        setEvents(eventsRes.data || []);
        setGuests(guestsRes.data || []);
        setVendors(vendorsRes.data || []);
        setTransport(transportRes.data || []);
        calculateWeddingScore(eventsRes.data, guestsRes.data, vendorsRes.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateWeddingScore = (eventsList, guestsList, vendorsList) => {
    let score = 100;
    const highRiskEvents = eventsList?.filter(e => e.risk_score && e.risk_score >= 70) || [];
    score -= highRiskEvents.length * 10;

    const pendingRsvp = guestsList?.filter(g => g.rsvp_status === 'pending') || [];
    score -= Math.min(pendingRsvp.length * 2, 15);

    const travelNotBooked = guestsList?.filter(g => g.needs_travel && !g.travel_booked) || [];
    score -= Math.min(travelNotBooked.length * 3, 20);

    const needHotel = guestsList?.filter(g => g.accommodation_status === 'need_hotel') || [];
    score -= needHotel.length * 4;

    const pickupNotArranged = guestsList?.filter(g => g.needs_pickup && !g.pickup_arranged) || [];
    score -= Math.min(pickupNotArranged.length * 2, 10);

    const delayedVendors = vendorsList?.filter(v => v.status === 'delayed') || [];
    score -= delayedVendors.length * 5;

    const pendingVendors = vendorsList?.filter(v => v.status === 'pending') || [];
    score -= pendingVendors.length * 3;

    setWeddingScore(Math.max(0, Math.min(100, score)));
  };

  // Guest stats
  const guestStats = {
    total: guests.length,
    accepted: guests.filter(g => g.rsvp_status === 'accepted').length,
    pending: guests.filter(g => g.rsvp_status === 'pending').length,
    declined: guests.filter(g => g.rsvp_status === 'declined').length,
    maybe: guests.filter(g => g.rsvp_status === 'maybe').length,
    needPickup: guests.filter(g => g.needs_pickup && !g.pickup_arranged).length,
    travelNotBooked: guests.filter(g => g.needs_travel && !g.travel_booked).length,
    needHotel: guests.filter(g => g.accommodation_status === 'need_hotel').length,
    international: guests.filter(g => g.location_tag === 'international').length,
    country: guests.filter(g => g.location_tag === 'country').length,
    city: guests.filter(g => g.location_tag === 'city').length,
  };

  // Vendor stats
  const vendorStats = {
    total: vendors.length,
    confirmed: vendors.filter(v => v.status === 'confirmed').length,
    delayed: vendors.filter(v => v.status === 'delayed').length,
    pending: vendors.filter(v => v.status === 'pending').length,
    completed: vendors.filter(v => v.status === 'completed').length,
    totalQuoted: vendors.reduce((sum, v) => sum + (parseFloat(v.amount_quoted) || 0), 0),
    totalPaid: vendors.reduce((sum, v) => sum + (parseFloat(v.amount_paid) || 0), 0),
  };

  // Filtered guests
  const filteredGuests = guests.filter(g => {
    if (guestFilter !== 'all' && g.relationship !== guestFilter) return false;
    if (locationFilter !== 'all' && g.location_tag !== locationFilter) return false;
    if (searchQuery && !g.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(g.origin_city || '').toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // Filtered vendors
  const filteredVendors = vendors.filter(v => {
    if (vendorEventFilter !== 'all' && v.event_name !== vendorEventFilter) return false;
    if (vendorStatusFilter !== 'all' && v.status !== vendorStatusFilter) return false;
    return true;
  });

  // Unique event names for vendor filter
  const vendorEventNames = [...new Set(vendors.map(v => v.event_name).filter(Boolean))];

  const tabs = [
    { id: 'overview', label: 'Overview', to: '/admin/overview' },
    { id: 'events', label: 'Events', to: '/admin/events' },
    { id: 'guests', label: 'Guests', to: '/admin/guests' },
    { id: 'vendors', label: 'Vendors', to: '/admin/vendors' },
    { id: 'travel', label: 'Travel & Logistics', to: '/admin/travel' },
    { id: 'alerts', label: 'Action Items', to: '/admin/alerts' },
  ];

  const rsvpColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-700 border-green-200';
      case 'declined': return 'bg-red-100 text-red-700 border-red-200';
      case 'maybe': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const tagColor = (rel) => {
    switch (rel) {
      case 'family': return 'bg-purple-100 text-purple-700';
      case 'close_friend': return 'bg-blue-100 text-blue-700';
      case 'relative': return 'bg-indigo-100 text-indigo-700';
      case 'colleague': return 'bg-teal-100 text-teal-700';
      case 'neighbor': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const locationIcon = (loc) => {
    switch (loc) {
      case 'city': return '🏙️';
      case 'country': return '🚆';
      case 'international': return '✈️';
      default: return '📍';
    }
  };

  const vendorStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'delayed': return 'bg-red-100 text-red-700 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'setup_in_progress': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'cancelled': return 'bg-gray-100 text-gray-500 border-gray-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const paymentColor = (status) => {
    switch (status) {
      case 'fully_paid': return 'text-green-600';
      case 'advance_paid': return 'text-blue-600';
      case 'partially_paid': return 'text-orange-600';
      case 'not_paid': return 'text-red-600 font-semibold';
      default: return 'text-gray-500';
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '—';
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  };

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-accent-main border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={wedding ? `${wedding.bride_name} & ${wedding.groom_name}'s Wedding` : 'Admin Dashboard'}
      activeTab={activeTab}
      tabs={tabs}
    >
      {/* ─── OVERVIEW TAB ─── */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 font-display">Wedding Overview</h2>
              {wedding && (
                <p className="text-gray-700 mt-1 font-medium">
                  {wedding.culture} Wedding &bull; {wedding.theme_type} Theme &bull; {wedding.venue_city}
                </p>
              )}
            </div>
            <button
              onClick={() => {
                const url = `${window.location.origin}/invite/${wedding?.id}`;
                navigator.clipboard.writeText(url);
                setLinkCopied(true);
                setTimeout(() => setLinkCopied(false), 2000);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                linkCopied
                  ? 'bg-green-100 text-green-700 border-green-300'
                  : 'bg-white/80 text-accent-main border-accent-main/25 hover:bg-accent-main hover:text-white hover:border-accent-main shadow-sm hover:shadow-md hover:shadow-accent-main/20'
              }`}
            >
              {linkCopied ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  RSVP Link
                </>
              )}
            </button>
          </div>

          {/* Health Meter + Quick Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <RiskMeter score={weddingScore} />
            </div>
            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              <StatCard icon="calendar" label="Events" value={events.length} color="accent-main" />
              <StatCard icon="guests" label="Total Guests" value={guestStats.total} color="green-500" />
              <StatCard icon="vendor" label="Vendors" value={vendorStats.total} color="purple-500" />
              <StatCard icon="transport" label="Vehicles" value={transport.length} color="blue-500" />
            </div>
          </div>

          {/* RSVP Breakdown */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">RSVP Status</h3>
            <div className="flex gap-2 flex-wrap">
              <RsvpPill label="Accepted" count={guestStats.accepted} color="bg-green-500" />
              <RsvpPill label="Pending" count={guestStats.pending} color="bg-yellow-500" />
              <RsvpPill label="Maybe" count={guestStats.maybe} color="bg-orange-400" />
              <RsvpPill label="Declined" count={guestStats.declined} color="bg-red-400" />
            </div>
            <div className="mt-3 w-full bg-gray-200 rounded-full h-3 overflow-hidden flex">
              <div className="bg-green-500 h-full" style={{ width: `${(guestStats.accepted / guestStats.total) * 100}%` }} />
              <div className="bg-yellow-500 h-full" style={{ width: `${(guestStats.pending / guestStats.total) * 100}%` }} />
              <div className="bg-orange-400 h-full" style={{ width: `${(guestStats.maybe / guestStats.total) * 100}%` }} />
              <div className="bg-red-400 h-full" style={{ width: `${(guestStats.declined / guestStats.total) * 100}%` }} />
            </div>
          </div>

          {/* Location + Vendor + Budget Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-card p-5 border-l-2 border-blue-400/30">
              <div className="text-2xl mb-1">🏙️</div>
              <p className="text-3xl font-bold text-gray-900">{guestStats.city}</p>
              <p className="text-sm text-gray-600">City (Local)</p>
            </div>
            <div className="glass-card p-5 border-l-2 border-orange-400/30">
              <div className="text-2xl mb-1">🚆</div>
              <p className="text-3xl font-bold text-gray-900">{guestStats.country}</p>
              <p className="text-sm text-gray-600">Domestic Travel</p>
            </div>
            <div className="glass-card p-5 border-l-2 border-purple-400/30">
              <div className="text-2xl mb-1">✈️</div>
              <p className="text-3xl font-bold text-gray-900">{guestStats.international}</p>
              <p className="text-sm text-gray-600">International</p>
            </div>
          </div>

          {/* Budget Overview */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Budget Overview (Vendors)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Quoted</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(vendorStats.totalQuoted)}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Total Paid</p>
                <p className="text-2xl font-bold text-green-700">{formatCurrency(vendorStats.totalPaid)}</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Balance Due</p>
                <p className="text-2xl font-bold text-red-700">{formatCurrency(vendorStats.totalQuoted - vendorStats.totalPaid)}</p>
              </div>
            </div>
            <div className="mt-3 w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div className="bg-green-500 h-full" style={{ width: `${(vendorStats.totalPaid / vendorStats.totalQuoted) * 100}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-1">{Math.round((vendorStats.totalPaid / vendorStats.totalQuoted) * 100)}% paid</p>
          </div>

          {/* Alerts Summary */}
          {(guestStats.travelNotBooked > 0 || guestStats.needHotel > 0 || guestStats.needPickup > 0 || vendorStats.delayed > 0 || vendorStats.pending > 0) && (
            <div className="glass-card p-5 border-l-4 border-red-400 bg-red-50/30">
              <h3 className="text-lg font-bold text-red-700 mb-3">Action Required</h3>
              <div className="space-y-2 text-sm">
                {vendorStats.delayed > 0 && (
                  <p className="text-red-600 font-medium">
                    {vendorStats.delayed} vendor(s) reporting delays
                  </p>
                )}
                {vendorStats.pending > 0 && (
                  <p className="text-orange-600 font-medium">
                    {vendorStats.pending} vendor(s) not yet confirmed
                  </p>
                )}
                {guestStats.travelNotBooked > 0 && (
                  <p className="text-red-600 font-medium">
                    {guestStats.travelNotBooked} guest(s) need travel but haven't booked yet
                  </p>
                )}
                {guestStats.needHotel > 0 && (
                  <p className="text-red-600 font-medium">
                    {guestStats.needHotel} guest(s) need hotel booking help
                  </p>
                )}
                {guestStats.needPickup > 0 && (
                  <p className="text-red-600 font-medium">
                    {guestStats.needPickup} guest(s) need pickup arrangement
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Events */}
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4 font-display">Upcoming Events</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── EVENTS TAB ─── */}
      {activeTab === 'events' && (
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-6 font-display">All Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      )}

      {/* ─── GUESTS TAB ─── */}
      {activeTab === 'guests' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-3xl font-bold text-gray-900 font-display">Guest Management</h2>
            <p className="text-sm text-gray-500">{filteredGuests.length} of {guests.length} guests</p>
          </div>

          {/* Filters */}
          <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
            <input
              type="text"
              placeholder="Search name or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm flex-1 min-w-[200px] focus:ring-2 focus:ring-accent-main/30 focus:border-accent-main outline-none"
            />
            <select value={guestFilter} onChange={(e) => setGuestFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value="all">All Relationships</option>
              <option value="family">Family</option>
              <option value="close_friend">Close Friends</option>
              <option value="relative">Relatives</option>
              <option value="colleague">Colleagues</option>
              <option value="neighbor">Neighbors</option>
            </select>
            <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value="all">All Locations</option>
              <option value="city">City (Local)</option>
              <option value="country">Domestic</option>
              <option value="international">International</option>
            </select>
          </div>

          {/* Guest Table */}
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Name</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Tags</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">RSVP</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">From</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Travel</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Stay</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Pickup</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Diet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredGuests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-sm text-gray-900">{guest.name}</div>
                        <div className="text-xs text-gray-500">{guest.side} side {guest.plus_ones > 0 ? `(+${guest.plus_ones})` : ''}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <span className={`px-2 py-0.5 text-xs rounded-full ${tagColor(guest.relationship)}`}>
                            {(guest.relationship || '').replace('_', ' ')}
                          </span>
                          <span className="text-xs">{locationIcon(guest.location_tag)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded-full border ${rsvpColor(guest.rsvp_status)}`}>
                          {guest.rsvp_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{guest.origin_city || '—'}</td>
                      <td className="px-4 py-3">
                        {guest.needs_travel ? (
                          <div>
                            <span className={`text-xs font-medium ${guest.travel_booked ? 'text-green-600' : 'text-red-600'}`}>
                              {guest.travel_booked ? '✓ Booked' : '✗ Not booked'}
                            </span>
                            <div className="text-xs text-gray-500">{guest.travel_mode}</div>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Local</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs ${
                          guest.accommodation_status === 'hotel_booked' ? 'text-green-600' :
                          guest.accommodation_status === 'need_hotel' ? 'text-red-600 font-semibold' :
                          'text-gray-500'
                        }`}>
                          {(guest.accommodation_status || 'unknown').replace('_', ' ')}
                        </span>
                        {guest.hotel_name && <div className="text-xs text-gray-400">{guest.hotel_name}</div>}
                      </td>
                      <td className="px-4 py-3">
                        {guest.needs_pickup ? (
                          <span className={`text-xs font-medium ${guest.pickup_arranged ? 'text-green-600' : 'text-red-600'}`}>
                            {guest.pickup_arranged ? '✓ Arranged' : '✗ Needed'}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{guest.dietary_preference?.replace('_', ' ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── VENDORS TAB ─── */}
      {activeTab === 'vendors' && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-3xl font-bold text-gray-900 font-display">Vendor Management</h2>
            <div className="flex gap-2 flex-wrap">
              <RsvpPill label="Confirmed" count={vendorStats.confirmed} color="bg-green-500" />
              <RsvpPill label="Delayed" count={vendorStats.delayed} color="bg-red-500" />
              <RsvpPill label="Pending" count={vendorStats.pending} color="bg-yellow-500" />
              <RsvpPill label="Completed" count={vendorStats.completed} color="bg-blue-500" />
            </div>
          </div>

          {/* Budget Summary */}
          <div className="glass-card p-5 mb-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-600">Total Quoted</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(vendorStats.totalQuoted)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Paid So Far</p>
                <p className="text-xl font-bold text-green-700">{formatCurrency(vendorStats.totalPaid)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Balance Due</p>
                <p className="text-xl font-bold text-red-700">{formatCurrency(vendorStats.totalQuoted - vendorStats.totalPaid)}</p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="glass-card p-4 mb-6 flex flex-wrap gap-3 items-center">
            <select value={vendorEventFilter} onChange={(e) => setVendorEventFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value="all">All Events</option>
              {vendorEventNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            <select value={vendorStatusFilter} onChange={(e) => setVendorStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white">
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="delayed">Delayed</option>
              <option value="setup_in_progress">Setup In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <p className="text-sm text-gray-500 ml-auto">{filteredVendors.length} of {vendors.length} vendors</p>
          </div>

          {/* Vendor Cards by Event */}
          <div className="space-y-6">
            {vendorEventNames
              .filter(name => vendorEventFilter === 'all' || name === vendorEventFilter)
              .map(eventName => {
                const eventVendors = filteredVendors.filter(v => v.event_name === eventName);
                if (eventVendors.length === 0) return null;
                const eventTotal = eventVendors.reduce((s, v) => s + (parseFloat(v.amount_quoted) || 0), 0);
                const eventPaid = eventVendors.reduce((s, v) => s + (parseFloat(v.amount_paid) || 0), 0);

                return (
                  <div key={eventName}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xl font-bold text-gray-900 font-display">{eventName}</h3>
                      <div className="text-sm text-gray-500">
                        {formatCurrency(eventPaid)} / {formatCurrency(eventTotal)}
                      </div>
                    </div>
                    <div className="space-y-3">
                      {eventVendors.map(vendor => (
                        <div key={vendor.id} className={`glass-card p-5 border-l-3 ${
                          vendor.status === 'delayed' ? 'border-l-4 border-red-400 bg-red-50/20' :
                          vendor.status === 'pending' ? 'border-l-4 border-yellow-400 bg-yellow-50/20' :
                          vendor.status === 'completed' ? 'border-l-4 border-blue-400 bg-blue-50/10' :
                          'border-l-4 border-green-400'
                        }`}>
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="text-base font-bold text-gray-900">{vendor.name}</h4>
                              <p className="text-sm text-gray-600">{vendor.category}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 text-xs rounded-full border ${vendorStatusColor(vendor.status)}`}>
                                {(vendor.status || '').replace('_', ' ')}
                              </span>
                              {vendor.status === 'delayed' && vendor.eta_delay_minutes > 0 && (
                                <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">
                                  +{vendor.eta_delay_minutes} min
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                            {/* Contact */}
                            <div>
                              <p className="text-gray-500 text-xs uppercase mb-1">Contact</p>
                              <p className="text-gray-900 font-medium">{vendor.contact_person || '—'}</p>
                              <p className="text-gray-600 text-xs">{vendor.contact_phone}</p>
                            </div>
                            {/* Schedule */}
                            <div>
                              <p className="text-gray-500 text-xs uppercase mb-1">Schedule</p>
                              <p className="text-gray-700">Setup: {vendor.setup_time || '—'}</p>
                              <p className="text-gray-700">Deadline: {vendor.delivery_deadline || '—'}</p>
                            </div>
                            {/* Payment */}
                            <div>
                              <p className="text-gray-500 text-xs uppercase mb-1">Payment</p>
                              <p className="text-gray-900 font-medium">{formatCurrency(vendor.amount_paid)} / {formatCurrency(vendor.amount_quoted)}</p>
                              <p className={`text-xs ${paymentColor(vendor.payment_status)}`}>
                                {(vendor.payment_status || '').replace('_', ' ')}
                              </p>
                            </div>
                          </div>

                          {/* Instructions / Notes */}
                          {(vendor.special_instructions || vendor.notes) && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              {vendor.special_instructions && (
                                <p className="text-xs text-gray-600"><span className="font-semibold">Instructions:</span> {vendor.special_instructions}</p>
                              )}
                              {vendor.notes && (
                                <p className="text-xs text-gray-500 mt-1"><span className="font-semibold">Notes:</span> {vendor.notes}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* ─── TRAVEL & LOGISTICS TAB ─── */}
      {activeTab === 'travel' && (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 font-display">Travel & Logistics</h2>

          {/* Transport Fleet */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Transport Fleet ({transport.length} vehicles)</h3>
            <div className="space-y-3">
              {transport.map(t => (
                <div key={t.id} className={`p-4 rounded-lg border ${
                  t.status === 'en_route' ? 'border-green-200 bg-green-50/30' :
                  t.status === 'assigned' ? 'border-blue-200 bg-blue-50/30' :
                  t.status === 'completed' ? 'border-gray-200 bg-gray-50/30 opacity-60' :
                  'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-sm text-gray-900">{t.vehicle_type}</p>
                        {t.vehicle_number && <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{t.vehicle_number}</span>}
                      </div>
                      <p className="text-xs text-gray-600">
                        {(t.purpose || '').replace('_', ' ')} &bull; Capacity: {t.capacity}
                      </p>
                      <p className="text-xs text-gray-600">
                        Driver: {t.driver_name} ({t.driver_contact})
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      t.status === 'en_route' ? 'bg-green-100 text-green-700' :
                      t.status === 'assigned' ? 'bg-blue-100 text-blue-700' :
                      t.status === 'completed' ? 'bg-gray-100 text-gray-500' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {(t.status || '').replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-700">
                    <p>{t.pickup_point} → {t.drop_point}</p>
                    {t.assigned_date && <p className="text-gray-500">{t.assigned_date} at {t.assigned_time}</p>}
                    {t.assigned_guests && t.assigned_guests.length > 0 && (
                      <p className="mt-1 font-medium">Guests: {t.assigned_guests.join(', ')}</p>
                    )}
                    {t.notes && <p className="text-gray-500 italic mt-1">{t.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Flight Arrivals */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Flight Arrivals</h3>
            <div className="space-y-3">
              {guests
                .filter(g => g.travel_mode === 'flight' && g.travel_booked && g.rsvp_status === 'accepted')
                .sort((a, b) => (a.arrival_date || '').localeCompare(b.arrival_date || ''))
                .map(g => (
                  <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{g.name}</p>
                      <p className="text-xs text-gray-500">{g.travel_details} &bull; from {g.origin_city}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">{g.arrival_date} at {g.arrival_time}</p>
                      <p className="text-xs text-gray-500">{g.arrival_location}</p>
                    </div>
                    <div>
                      {g.pickup_arranged ? (
                        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">Pickup OK</span>
                      ) : g.needs_pickup ? (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700">Needs Pickup</span>
                      ) : (
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-500">Self</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Train Arrivals */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Train Arrivals</h3>
            <div className="space-y-3">
              {guests
                .filter(g => g.travel_mode === 'train' && g.rsvp_status === 'accepted')
                .map(g => (
                  <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{g.name}</p>
                      <p className="text-xs text-gray-500">{g.travel_details || 'Train details pending'} &bull; from {g.origin_city}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-700">{g.arrival_date}</p>
                      <p className={`text-xs ${g.travel_booked ? 'text-green-600' : 'text-red-600 font-semibold'}`}>
                        {g.travel_booked ? 'Booked' : 'NOT BOOKED'}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Hotel Summary */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Hotel Bookings</h3>
            <div className="space-y-3">
              {guests
                .filter(g => g.accommodation_status === 'hotel_booked' && g.hotel_name)
                .sort((a, b) => (a.hotel_name || '').localeCompare(b.hotel_name || ''))
                .map(g => (
                  <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{g.name}</p>
                      <p className="text-xs text-gray-500">{g.hotel_name} - Room {g.room_number}</p>
                    </div>
                    <div className="text-right text-xs text-gray-600">
                      {g.checkin_date} → {g.checkout_date}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── ACTION ITEMS TAB ─── */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 font-display">Action Items</h2>

          {/* Delayed Vendors */}
          {vendors.filter(v => v.status === 'delayed').length > 0 && (
            <div className="glass-card p-5 border-l-4 border-red-400">
              <h3 className="text-lg font-bold text-gray-900 mb-3">🚨 Delayed Vendors ({vendors.filter(v => v.status === 'delayed').length})</h3>
              <div className="space-y-2">
                {vendors.filter(v => v.status === 'delayed').map(v => (
                  <div key={v.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{v.name}</p>
                      <p className="text-xs text-gray-500">{v.event_name} — {v.category}</p>
                      {v.notes && <p className="text-xs text-red-600 mt-1">{v.notes}</p>}
                    </div>
                    <div className="text-right">
                      {v.eta_delay_minutes > 0 && (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700 font-semibold">+{v.eta_delay_minutes} min</span>
                      )}
                      <p className="text-xs text-gray-500 mt-1">{v.contact_person} — {v.contact_phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Vendors */}
          {vendors.filter(v => v.status === 'pending').length > 0 && (
            <div className="glass-card p-5 border-l-4 border-yellow-400">
              <h3 className="text-lg font-bold text-gray-900 mb-3">⏳ Vendors Not Confirmed ({vendors.filter(v => v.status === 'pending').length})</h3>
              <div className="space-y-2">
                {vendors.filter(v => v.status === 'pending').map(v => (
                  <div key={v.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{v.name}</p>
                      <p className="text-xs text-gray-500">{v.event_name} — {v.category}</p>
                      {v.notes && <p className="text-xs text-yellow-700 mt-1">{v.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className={`text-xs ${paymentColor(v.payment_status)}`}>{(v.payment_status || '').replace('_', ' ')}</p>
                      <p className="text-xs text-gray-500 mt-1">{v.contact_phone}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unpaid Vendors */}
          {vendors.filter(v => v.payment_status === 'not_paid').length > 0 && (
            <div className="glass-card p-5 border-l-4 border-orange-400">
              <h3 className="text-lg font-bold text-gray-900 mb-3">💰 Unpaid Vendors ({vendors.filter(v => v.payment_status === 'not_paid').length})</h3>
              <div className="space-y-2">
                {vendors.filter(v => v.payment_status === 'not_paid').map(v => (
                  <div key={v.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{v.name}</p>
                      <p className="text-xs text-gray-500">{v.event_name} — {v.category}</p>
                    </div>
                    <p className="text-sm font-bold text-red-700">{formatCurrency(v.amount_quoted)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Travel Not Booked */}
          <AlertSection
            title="Travel Not Booked"
            icon="✈️"
            color="red"
            guests={guests.filter(g => g.needs_travel && !g.travel_booked && g.rsvp_status !== 'declined')}
            renderDetail={(g) => `${g.travel_mode || 'TBD'} from ${g.origin_city} — ${g.rsvp_status}`}
          />

          {/* Need Hotel */}
          <AlertSection
            title="Need Hotel Booking"
            icon="🏨"
            color="orange"
            guests={guests.filter(g => g.accommodation_status === 'need_hotel')}
            renderDetail={(g) => `Checkin: ${g.checkin_date || 'TBD'} — from ${g.origin_city}`}
          />

          {/* Pickup Not Arranged */}
          <AlertSection
            title="Pickup Not Arranged"
            icon="🚗"
            color="yellow"
            guests={guests.filter(g => g.needs_pickup && !g.pickup_arranged && g.rsvp_status === 'accepted')}
            renderDetail={(g) => `${g.arrival_location || 'Location TBD'} — ${g.arrival_date || 'Date TBD'} at ${g.arrival_time || 'TBD'}`}
          />

          {/* Drop Not Arranged */}
          <AlertSection
            title="Drop Not Arranged"
            icon="🚕"
            color="blue"
            guests={guests.filter(g => g.needs_drop && !g.drop_arranged && g.rsvp_status === 'accepted')}
            renderDetail={(g) => `Departure: ${g.departure_date || 'TBD'}`}
          />

          {/* Pending RSVPs */}
          <AlertSection
            title="RSVP Pending — Follow Up"
            icon="📩"
            color="gray"
            guests={guests.filter(g => g.rsvp_status === 'pending')}
            renderDetail={(g) => `${(g.relationship || '').replace('_', ' ')} — ${g.side} side — ${g.origin_city}`}
          />

          {/* Special Needs */}
          <AlertSection
            title="Special Needs / Dietary"
            icon="⚠️"
            color="purple"
            guests={guests.filter(g => g.special_needs && g.rsvp_status === 'accepted')}
            renderDetail={(g) => g.special_needs}
          />
        </div>
      )}
    </DashboardLayout>
  );
};

// ─── Sub-components ───

const StatCard = ({ icon, label, value, color }) => {
  const icons = {
    calendar: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
    guests: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />,
    check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />,
    pending: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
    vendor: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />,
    transport: <><path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" /></>,
  };

  const colorMap = {
    'accent-main': { border: 'border-[#7A1E2C]/30', bg: 'bg-[#7A1E2C]/15', borderInner: 'border-[#7A1E2C]/20', text: 'text-[#7A1E2C]' },
    'green-500': { border: 'border-green-500/30', bg: 'bg-green-500/15', borderInner: 'border-green-500/20', text: 'text-green-500' },
    'purple-500': { border: 'border-purple-500/30', bg: 'bg-purple-500/15', borderInner: 'border-purple-500/20', text: 'text-purple-500' },
    'blue-500': { border: 'border-blue-500/30', bg: 'bg-blue-500/15', borderInner: 'border-blue-500/20', text: 'text-blue-500' },
  };
  const c = colorMap[color] || colorMap['accent-main'];

  return (
    <div className={`glass-card p-5 relative overflow-hidden border-l-2 ${c.border}`}>
      <div className="flex items-center gap-3 relative z-10">
        <div className={`p-3 ${c.bg} rounded-xl border ${c.borderInner}`}>
          <svg className={`w-6 h-6 ${c.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {icons[icon]}
          </svg>
        </div>
        <div>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-600">{label}</p>
        </div>
      </div>
    </div>
  );
};

const RsvpPill = ({ label, count, color }) => (
  <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-gray-200 shadow-sm">
    <div className={`w-3 h-3 rounded-full ${color}`} />
    <span className="text-sm font-medium text-gray-700">{label}</span>
    <span className="text-sm font-bold text-gray-900">{count}</span>
  </div>
);

const AlertSection = ({ title, icon, color, guests, renderDetail }) => {
  if (guests.length === 0) return null;

  const borderColors = {
    red: 'border-red-400', orange: 'border-orange-400', yellow: 'border-yellow-400',
    blue: 'border-blue-400', gray: 'border-gray-400', purple: 'border-purple-400',
  };

  return (
    <div className={`glass-card p-5 border-l-4 ${borderColors[color]}`}>
      <h3 className="text-lg font-bold text-gray-900 mb-3">{icon} {title} ({guests.length})</h3>
      <div className="space-y-2">
        {guests.map(g => (
          <div key={g.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-semibold text-sm text-gray-900">{g.name}</p>
              <p className="text-xs text-gray-500">{renderDetail(g)}</p>
            </div>
            {g.phone && <p className="text-xs text-gray-400">{g.phone}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
