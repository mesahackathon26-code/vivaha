import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import { supabase } from '../services/supabaseClient';

const RELATIONSHIPS = [
  { value: 'family', label: 'Family' },
  { value: 'close_friend', label: 'Close Friend' },
  { value: 'relative', label: 'Relative' },
  { value: 'colleague', label: 'Colleague' },
  { value: 'neighbor', label: 'Neighbor' },
];

const SIDES = [
  { value: 'bride', label: "Bride's Side" },
  { value: 'groom', label: "Groom's Side" },
];

const RSVP_OPTIONS = [
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'accepted', label: 'Accepted', color: 'green' },
  { value: 'declined', label: 'Declined', color: 'red' },
  { value: 'maybe', label: 'Maybe', color: 'blue' },
];

const ACCOMMODATION_OPTIONS = [
  { value: 'need_hotel', label: 'Need Hotel', icon: '🏨' },
  { value: 'hotel_booked', label: 'Hotel Booked', icon: '✅' },
  { value: 'staying_with_family', label: 'Staying with Family', icon: '🏠' },
  { value: 'self_arranged', label: 'Self Arranged', icon: '📋' },
];

const TRAVEL_MODES = [
  { value: 'flight', label: 'Flight' },
  { value: 'train', label: 'Train' },
  { value: 'car', label: 'Car' },
  { value: 'bus', label: 'Bus' },
];

const DIETARY_OPTIONS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'non_veg', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'jain', label: 'Jain' },
  { value: 'eggetarian', label: 'Eggetarian' },
];

const emptyGuest = {
  name: '',
  email: '',
  phone: '',
  relationship: 'family',
  side: 'bride',
  rsvp_status: 'pending',
  plus_ones: 0,
  accommodation_status: 'need_hotel',
  hotel_name: '',
  room_number: '',
  checkin_date: '',
  checkout_date: '',
  needs_travel: false,
  travel_booked: false,
  travel_mode: 'flight',
  travel_details: '',
  origin_city: '',
  arrival_date: '',
  arrival_time: '',
  arrival_location: '',
  needs_pickup: false,
  pickup_location: '',
  needs_drop: false,
  departure_date: '',
  dietary_preference: 'veg',
  special_needs: '',
  location_tag: 'city',
};

const SectionCard = ({ icon, title, subtitle, children, accentColor = 'accent-main' }) => (
  <div className="glass-card p-0 overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-200/60 bg-gradient-to-r from-maroon-soft/30 to-transparent">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-main to-accent-glow flex items-center justify-center shadow-md shadow-accent-main/20">
          {icon}
        </div>
        <div>
          <h3 className="text-lg font-bold text-gray-900 font-display">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const InputField = ({ label, required, children }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
      {label} {required && <span className="text-accent-glow">*</span>}
    </label>
    {children}
  </div>
);

const inputClass =
  'w-full px-4 py-2.5 rounded-xl border border-gray-300/80 bg-white/80 text-gray-900 text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-main/30 focus:border-accent-main/50 transition-all duration-200';

const selectClass =
  'w-full px-4 py-2.5 rounded-xl border border-gray-300/80 bg-white/80 text-gray-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent-main/30 focus:border-accent-main/50 transition-all duration-200 appearance-none cursor-pointer';

const ToggleSwitch = ({ checked, onChange, label }) => (
  <label className="flex items-center gap-3 cursor-pointer group">
    <div className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${checked ? 'bg-gradient-to-r from-accent-main to-accent-glow' : 'bg-gray-300'}`}>
      <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </div>
    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">{label}</span>
  </label>
);

const PillSelector = ({ options, value, onChange, colorMap }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((opt) => {
      const isActive = value === opt.value;
      const color = colorMap?.[opt.value] || 'accent';
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 border ${
            isActive
              ? 'bg-gradient-to-r from-maroon-dark to-accent-main text-white border-accent-main shadow-md shadow-accent-main/20'
              : 'bg-white/80 text-gray-600 border-gray-300/60 hover:border-accent-main/30 hover:text-maroon-dark'
          }`}
        >
          {opt.icon && <span className="mr-1">{opt.icon}</span>}
          {opt.label}
        </button>
      );
    })}
  </div>
);

const BridegroomGuests = () => {
  const { user } = useAuth();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [formData, setFormData] = useState({ ...emptyGuest });
  const [showForm, setShowForm] = useState(false);
  const [wedding, setWedding] = useState(null);
  const [events, setEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSide, setFilterSide] = useState('all');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: userData } = await supabase
        .from('users')
        .select('wedding_id')
        .eq('email', user.email)
        .single();

      if (userData?.wedding_id) {
        const [weddingRes, guestsRes, eventsRes] = await Promise.all([
          supabase.from('weddings').select('*').eq('id', userData.wedding_id).single(),
          supabase.from('guests').select('*').eq('wedding_id', userData.wedding_id).order('name'),
          supabase.from('events').select('*').eq('wedding_id', userData.wedding_id).order('datetime'),
        ]);
        setWedding(weddingRes.data);
        setGuests(guestsRes.data || []);
        setEvents(eventsRes.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleEventToggle = (eventName) => {
    setFormData((prev) => {
      const current = prev.events_attending || [];
      return {
        ...prev,
        events_attending: current.includes(eventName)
          ? current.filter((e) => e !== eventName)
          : [...current, eventName],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    try {
      setSaving(true);
      const guestPayload = {
        ...formData,
        wedding_id: wedding?.id,
      };

      if (editingGuest) {
        await supabase.from('guests').update(guestPayload).eq('id', editingGuest.id);
        setSuccessMessage(`${formData.name}'s details updated successfully!`);
      } else {
        await supabase.from('guests').insert(guestPayload);
        setSuccessMessage(`${formData.name} added to the guest list!`);
      }

      setFormData({ ...emptyGuest });
      setEditingGuest(null);
      setShowForm(false);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (error) {
      console.error('Error saving guest:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (guest) => {
    setEditingGuest(guest);
    setFormData({ ...emptyGuest, ...guest });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (guest) => {
    if (!window.confirm(`Remove ${guest.name} from the guest list?`)) return;
    try {
      await supabase.from('guests').delete().eq('id', guest.id);
      setSuccessMessage(`${guest.name} removed from the guest list.`);
      fetchData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (error) {
      console.error('Error deleting guest:', error);
    }
  };

  const handleCancel = () => {
    setFormData({ ...emptyGuest });
    setEditingGuest(null);
    setShowForm(false);
  };

  const filteredGuests = guests.filter((g) => {
    const matchesSearch =
      g.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.origin_city?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSide = filterSide === 'all' || g.side === filterSide;
    return matchesSearch && matchesSide;
  });

  const stats = {
    total: guests.length,
    accepted: guests.filter((g) => g.rsvp_status === 'accepted').length,
    pending: guests.filter((g) => g.rsvp_status === 'pending').length,
    declined: guests.filter((g) => g.rsvp_status === 'declined').length,
    bride: guests.filter((g) => g.side === 'bride').length,
    groom: guests.filter((g) => g.side === 'groom').length,
  };

  if (loading) {
    return (
      <DashboardLayout title="Guest Management">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-accent-main border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={wedding ? `${wedding.bride_name} & ${wedding.groom_name} — Guests` : 'Guest Management'}>
      <div className="space-y-6">

        {/* Success Toast */}
        {successMessage && (
          <div className="fixed top-20 right-6 z-50 animate-slide-in">
            <div className="glass-card px-6 py-4 border-l-4 border-green-500 bg-gradient-to-r from-green-50 to-white shadow-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-800">{successMessage}</p>
              </div>
            </div>
          </div>
        )}

        {/* Page Header with Mandala Ornament */}
        <div className="text-center mb-2">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-accent-main/40"></div>
            <svg className="w-8 h-8 text-accent-main/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10" strokeDasharray="2 2" />
              <circle cx="12" cy="12" r="6" strokeDasharray="1 1" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-accent-main/40"></div>
          </div>
          <h1 className="text-3xl font-display font-bold text-gray-900 tracking-tight">Guest Management</h1>
          <p className="text-gray-500 text-sm mt-1 font-medium">Manage every guest detail with care and grace</p>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Guests', value: stats.total, bg: 'from-accent-main/10 to-accent-glow/5', text: 'text-accent-main' },
            { label: 'Accepted', value: stats.accepted, bg: 'from-green-100 to-green-50', text: 'text-green-700' },
            { label: 'Pending', value: stats.pending, bg: 'from-yellow-100 to-yellow-50', text: 'text-yellow-700' },
            { label: 'Declined', value: stats.declined, bg: 'from-red-100 to-red-50', text: 'text-red-600' },
            { label: "Bride's Side", value: stats.bride, bg: 'from-pink-100 to-pink-50', text: 'text-pink-700' },
            { label: "Groom's Side", value: stats.groom, bg: 'from-blue-100 to-blue-50', text: 'text-blue-700' },
          ].map((stat) => (
            <div key={stat.label} className={`glass-card p-4 bg-gradient-to-br ${stat.bg} text-center`}>
              <p className={`text-2xl font-bold ${stat.text} font-display`}>{stat.value}</p>
              <p className="text-xs text-gray-500 font-medium mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, email, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${inputClass} pl-10`}
            />
          </div>
          <div className="flex gap-2">
            {['all', 'bride', 'groom'].map((side) => (
              <button
                key={side}
                onClick={() => setFilterSide(side)}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  filterSide === side
                    ? 'bg-gradient-to-r from-maroon-dark to-accent-main text-white shadow-md'
                    : 'bg-white/80 text-gray-600 border border-gray-300/60 hover:border-accent-main/30'
                }`}
              >
                {side === 'all' ? 'All' : side === 'bride' ? "Bride's" : "Groom's"}
              </button>
            ))}
          </div>
          <button
            onClick={() => { setShowForm(true); setEditingGuest(null); setFormData({ ...emptyGuest }); }}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Guest
          </button>
        </div>

        {/* Guest Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="glass-card p-6 border-t-4 border-accent-main bg-gradient-to-br from-maroon-soft/20 to-transparent">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-xl font-bold text-gray-900 font-display">
                  {editingGuest ? `Editing — ${editingGuest.name}` : 'Add New Guest'}
                </h2>
                <button type="button" onClick={handleCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-gray-500">Fill in the details below. Fields marked with * are required.</p>
            </div>

            {/* Personal Information */}
            <SectionCard
              title="Personal Information"
              subtitle="Basic guest details"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <InputField label="Full Name" required>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter guest's full name"
                    className={inputClass}
                    required
                  />
                </InputField>
                <InputField label="Email Address" required>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="guest@email.com"
                    className={inputClass}
                    required
                  />
                </InputField>
                <InputField label="Phone Number">
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </InputField>
                <InputField label="Plus Ones">
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formData.plus_ones}
                    onChange={(e) => handleChange('plus_ones', parseInt(e.target.value) || 0)}
                    className={inputClass}
                  />
                </InputField>
              </div>

              <div className="mt-5">
                <InputField label="Relationship">
                  <PillSelector options={RELATIONSHIPS} value={formData.relationship} onChange={(v) => handleChange('relationship', v)} />
                </InputField>
              </div>

              <div className="mt-5">
                <InputField label="Side">
                  <PillSelector options={SIDES} value={formData.side} onChange={(v) => handleChange('side', v)} />
                </InputField>
              </div>
            </SectionCard>

            {/* RSVP & Events */}
            <SectionCard
              title="RSVP & Events"
              subtitle="Attendance confirmation and event selection"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              }
            >
              <div className="mb-5">
                <InputField label="RSVP Status">
                  <PillSelector options={RSVP_OPTIONS} value={formData.rsvp_status} onChange={(v) => handleChange('rsvp_status', v)} />
                </InputField>
              </div>

              {events.length > 0 && (
                <InputField label="Events Attending">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                    {events.map((event) => {
                      const isSelected = (formData.events_attending || []).includes(event.name);
                      return (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => handleEventToggle(event.name)}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-accent-main/40 bg-maroon-soft/30 shadow-sm'
                              : 'border-gray-200/60 bg-white/60 hover:border-accent-main/20'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-gradient-to-br from-accent-main to-accent-glow border-accent-main'
                              : 'border-gray-300'
                          }`}>
                            {isSelected && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800 truncate">{event.name}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(event.datetime).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                              {event.venue && ` • ${event.venue}`}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </InputField>
              )}
            </SectionCard>

            {/* Accommodation */}
            <SectionCard
              title="Accommodation"
              subtitle="Lodging arrangements for the guest"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
            >
              <div className="mb-5">
                <InputField label="Accommodation Status">
                  <PillSelector options={ACCOMMODATION_OPTIONS} value={formData.accommodation_status} onChange={(v) => handleChange('accommodation_status', v)} />
                </InputField>
              </div>

              {formData.accommodation_status === 'hotel_booked' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-gray-200/40">
                  <InputField label="Hotel Name">
                    <input
                      type="text"
                      value={formData.hotel_name}
                      onChange={(e) => handleChange('hotel_name', e.target.value)}
                      placeholder="Hotel name"
                      className={inputClass}
                    />
                  </InputField>
                  <InputField label="Room Number">
                    <input
                      type="text"
                      value={formData.room_number}
                      onChange={(e) => handleChange('room_number', e.target.value)}
                      placeholder="Room #"
                      className={inputClass}
                    />
                  </InputField>
                  <InputField label="Check-in Date">
                    <input
                      type="date"
                      value={formData.checkin_date}
                      onChange={(e) => handleChange('checkin_date', e.target.value)}
                      className={inputClass}
                    />
                  </InputField>
                  <InputField label="Check-out Date">
                    <input
                      type="date"
                      value={formData.checkout_date}
                      onChange={(e) => handleChange('checkout_date', e.target.value)}
                      className={inputClass}
                    />
                  </InputField>
                </div>
              )}
            </SectionCard>

            {/* Travel */}
            <SectionCard
              title="Travel Details"
              subtitle="How the guest will arrive"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            >
              <div className="space-y-5">
                <ToggleSwitch
                  checked={formData.needs_travel}
                  onChange={() => handleChange('needs_travel', !formData.needs_travel)}
                  label="Guest needs to travel"
                />

                {formData.needs_travel && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-gray-200/40">
                      <InputField label="Travel Mode">
                        <PillSelector options={TRAVEL_MODES} value={formData.travel_mode} onChange={(v) => handleChange('travel_mode', v)} />
                      </InputField>
                      <div>
                        <ToggleSwitch
                          checked={formData.travel_booked}
                          onChange={() => handleChange('travel_booked', !formData.travel_booked)}
                          label="Travel booked"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <InputField label="Origin City">
                        <input
                          type="text"
                          value={formData.origin_city}
                          onChange={(e) => handleChange('origin_city', e.target.value)}
                          placeholder="e.g. Mumbai"
                          className={inputClass}
                        />
                      </InputField>
                      <InputField label="Travel Details">
                        <input
                          type="text"
                          value={formData.travel_details}
                          onChange={(e) => handleChange('travel_details', e.target.value)}
                          placeholder="Flight/Train number, etc."
                          className={inputClass}
                        />
                      </InputField>
                      <InputField label="Arrival Date">
                        <input
                          type="date"
                          value={formData.arrival_date}
                          onChange={(e) => handleChange('arrival_date', e.target.value)}
                          className={inputClass}
                        />
                      </InputField>
                      <InputField label="Arrival Time">
                        <input
                          type="time"
                          value={formData.arrival_time}
                          onChange={(e) => handleChange('arrival_time', e.target.value)}
                          className={inputClass}
                        />
                      </InputField>
                      <InputField label="Arrival Location">
                        <input
                          type="text"
                          value={formData.arrival_location}
                          onChange={(e) => handleChange('arrival_location', e.target.value)}
                          placeholder="Airport/Station name"
                          className={inputClass}
                        />
                      </InputField>
                    </div>
                  </>
                )}
              </div>
            </SectionCard>

            {/* Pickup & Drop */}
            <SectionCard
              title="Pickup & Drop"
              subtitle="Transport arrangements"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              }
            >
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row gap-6">
                  <ToggleSwitch
                    checked={formData.needs_pickup}
                    onChange={() => handleChange('needs_pickup', !formData.needs_pickup)}
                    label="Needs pickup"
                  />
                  <ToggleSwitch
                    checked={formData.needs_drop}
                    onChange={() => handleChange('needs_drop', !formData.needs_drop)}
                    label="Needs drop-off"
                  />
                </div>

                {(formData.needs_pickup || formData.needs_drop) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-gray-200/40">
                    {formData.needs_pickup && (
                      <InputField label="Pickup Location">
                        <input
                          type="text"
                          value={formData.pickup_location}
                          onChange={(e) => handleChange('pickup_location', e.target.value)}
                          placeholder="Airport/Station for pickup"
                          className={inputClass}
                        />
                      </InputField>
                    )}
                    {formData.needs_drop && (
                      <InputField label="Departure Date">
                        <input
                          type="date"
                          value={formData.departure_date}
                          onChange={(e) => handleChange('departure_date', e.target.value)}
                          className={inputClass}
                        />
                      </InputField>
                    )}
                  </div>
                )}
              </div>
            </SectionCard>

            {/* Dietary & Special Needs */}
            <SectionCard
              title="Preferences & Special Needs"
              subtitle="Dietary requirements and accessibility"
              icon={
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              }
            >
              <div className="space-y-5">
                <InputField label="Dietary Preference">
                  <PillSelector options={DIETARY_OPTIONS} value={formData.dietary_preference} onChange={(v) => handleChange('dietary_preference', v)} />
                </InputField>
                <InputField label="Special Needs / Notes">
                  <textarea
                    value={formData.special_needs}
                    onChange={(e) => handleChange('special_needs', e.target.value)}
                    placeholder="Wheelchair access, elderly care, allergies, etc."
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </InputField>
              </div>
            </SectionCard>

            {/* Submit Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={handleCancel} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {editingGuest ? 'Update Guest' : 'Add Guest'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Guest Cards List */}
        {!showForm && (
          <div className="space-y-4">
            {filteredGuests.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-maroon-soft/40 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-accent-main/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-800 font-display mb-1">No guests yet</h3>
                <p className="text-gray-500 text-sm">Start adding guests to your celebration</p>
              </div>
            ) : (
              filteredGuests.map((guest) => (
                <div
                  key={guest.id}
                  className="glass-card p-5 hover:shadow-xl transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Guest Info */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Avatar */}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent-main to-accent-glow flex items-center justify-center flex-shrink-0 shadow-md shadow-accent-main/20">
                        <span className="text-white text-lg font-bold font-display">
                          {(guest.name || '?')[0].toUpperCase()}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-gray-900 font-display truncate">{guest.name}</h3>
                          {guest.plus_ones > 0 && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-purple-100 text-purple-700 font-medium">
                              +{guest.plus_ones}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-gray-500 truncate">{guest.email}</p>

                        <div className="flex flex-wrap gap-1.5 mt-2">
                          <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                            guest.rsvp_status === 'accepted' ? 'bg-green-100 text-green-700' :
                            guest.rsvp_status === 'declined' ? 'bg-red-100 text-red-600' :
                            guest.rsvp_status === 'maybe' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {guest.rsvp_status}
                          </span>
                          <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                            guest.side === 'bride' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {guest.side}'s side
                          </span>
                          <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600 font-medium">
                            {(guest.relationship || '').replace('_', ' ')}
                          </span>
                          {guest.dietary_preference && guest.dietary_preference !== 'veg' && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-orange-100 text-orange-700 font-medium">
                              {guest.dietary_preference.replace('_', '-')}
                            </span>
                          )}
                          {guest.needs_travel && (
                            <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              guest.travel_booked ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                            }`}>
                              {guest.travel_booked ? 'travel booked' : 'travel pending'}
                            </span>
                          )}
                          {guest.origin_city && (
                            <span className="px-2 py-0.5 text-xs rounded-full bg-indigo-100 text-indigo-700 font-medium">
                              from {guest.origin_city}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={() => handleEdit(guest)}
                        className="p-2 rounded-lg hover:bg-accent-main/10 text-gray-400 hover:text-accent-main transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(guest)}
                        className="p-2 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors"
                        title="Remove"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BridegroomGuests;
