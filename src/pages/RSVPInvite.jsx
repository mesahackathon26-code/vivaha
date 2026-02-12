import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import VivahaLogo from '../components/VivahaLogo';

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

const TRAVEL_MODES = [
  { value: 'flight', label: 'Flight', icon: '✈️' },
  { value: 'train', label: 'Train', icon: '🚆' },
  { value: 'car', label: 'Car', icon: '🚗' },
  { value: 'bus', label: 'Bus', icon: '🚌' },
];

const DIETARY_OPTIONS = [
  { value: 'veg', label: 'Vegetarian', icon: '🥬' },
  { value: 'non_veg', label: 'Non-Veg', icon: '🍗' },
  { value: 'vegan', label: 'Vegan', icon: '🌱' },
  { value: 'jain', label: 'Jain', icon: '🙏' },
  { value: 'eggetarian', label: 'Eggetarian', icon: '🥚' },
];

const ACCOMMODATION_OPTIONS = [
  { value: 'need_hotel', label: 'Need Hotel Arrangement', icon: '🏨' },
  { value: 'self_arranged', label: "I'll Arrange My Own", icon: '📋' },
  { value: 'staying_with_family', label: 'Staying with Family', icon: '🏠' },
];

const inputClass =
  'w-full px-4 py-3 rounded-2xl border border-gray-300/80 bg-white/90 text-gray-900 text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-main/30 focus:border-accent-main/50 transition-all duration-200';

const PillSelect = ({ options, value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((opt) => (
      <button
        key={opt.value}
        type="button"
        onClick={() => onChange(opt.value)}
        className={`px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 border ${
          value === opt.value
            ? 'bg-gradient-to-r from-maroon-dark to-accent-main text-white border-accent-main shadow-md shadow-accent-main/20'
            : 'bg-white/80 text-gray-900 border-gray-300/60 hover:border-accent-main/30 hover:text-maroon-dark'
        }`}
      >
        {opt.icon && <span className="mr-1.5">{opt.icon}</span>}
        {opt.label}
      </button>
    ))}
  </div>
);

const RSVPInvite = () => {
  const { weddingId } = useParams();
  const [loading, setLoading] = useState(true);
  const [wedding, setWedding] = useState(null);
  const [events, setEvents] = useState([]);
  const [step, setStep] = useState(0); // 0=welcome, 1=personal, 2=rsvp, 3=travel, 4=preferences, 5=done
  const [declined, setDeclined] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingGuest, setExistingGuest] = useState(null);
  const [canChangeRsvp, setCanChangeRsvp] = useState(true);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: 'family',
    side: 'bride',
    rsvp_status: 'accepted',
    plus_ones: 0,
    origin_city: '',
    needs_travel: false,
    travel_mode: 'flight',
    accommodation_status: 'need_hotel',
    dietary_preference: 'veg',
    special_needs: '',
    events_attending: [],
  });

  useEffect(() => {
    fetchWedding();
  }, [weddingId]);

  const fetchWedding = async () => {
    try {
      setLoading(true);
      const { data: weddingData } = await supabase
        .from('weddings')
        .select('*')
        .eq('id', weddingId)
        .single();

      if (weddingData) {
        setWedding(weddingData);
        const weddingDate = new Date(weddingData.wedding_date);
        setCanChangeRsvp(weddingDate > new Date());

        const { data: eventsData } = await supabase
          .from('events')
          .select('*')
          .eq('wedding_id', weddingId)
          .order('datetime');

        setEvents(eventsData || []);
        setForm((prev) => ({
          ...prev,
          events_attending: (eventsData || []).map((e) => e.name),
        }));
      }
    } catch (error) {
      console.error('Error fetching wedding:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEventToggle = (eventName) => {
    setForm((prev) => {
      const current = prev.events_attending || [];
      return {
        ...prev,
        events_attending: current.includes(eventName)
          ? current.filter((e) => e !== eventName)
          : [...current, eventName],
      };
    });
  };

  const checkExisting = async () => {
    if (!form.email) return false;
    const { data } = await supabase
      .from('guests')
      .select('*')
      .eq('email', form.email)
      .eq('wedding_id', weddingId)
      .maybeSingle();
    if (data) {
      setExistingGuest(data);
      return true;
    }
    return false;
  };

  const buildPayload = (overrides = {}) => {
    const merged = { ...form, ...overrides };
    return {
      wedding_id: weddingId,
      name: merged.name,
      email: merged.email,
      phone: merged.phone || null,
      relationship: merged.relationship,
      side: merged.side,
      rsvp_status: merged.rsvp_status,
      plus_ones: merged.plus_ones || 0,
      origin_city: merged.origin_city || null,
      location_tag: merged.origin_city ? 'country' : 'city',
      needs_travel: merged.needs_travel || false,
      travel_mode: merged.needs_travel ? merged.travel_mode : null,
      accommodation_status: merged.accommodation_status,
      dietary_preference: merged.dietary_preference,
      special_needs: merged.special_needs || null,
      events_attending: merged.events_attending || [],
    };
  };

  const handleSubmit = async () => {
    try {
      setSaving(true);
      const payload = buildPayload(declined ? { rsvp_status: 'declined' } : {});

      if (existingGuest) {
        const { error } = await supabase.from('guests').update(payload).eq('id', existingGuest.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('guests').insert(payload);
        if (error) throw error;
      }

      setStep(5);
    } catch (error) {
      console.error('Error saving RSVP:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDecline = async () => {
    try {
      setSaving(true);
      const payload = buildPayload({ rsvp_status: 'declined' });

      if (existingGuest) {
        const { error } = await supabase.from('guests').update(payload).eq('id', existingGuest.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('guests').insert(payload);
        if (error) throw error;
      }

      setDeclined(true);
      setForm((prev) => ({ ...prev, rsvp_status: 'declined' }));
    } catch (error) {
      console.error('Error saving decline:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleChangeMind = () => {
    setDeclined(false);
    setForm((prev) => ({ ...prev, rsvp_status: 'accepted' }));
    setStep(2);
  };

  const weddingDate = wedding ? new Date(wedding.wedding_date) : null;
  const daysUntil = weddingDate ? Math.ceil((weddingDate - new Date()) / (1000 * 60 * 60 * 24)) : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF7F2] via-[#FDF2F4] to-[#F2D4C6]">
        <div className="w-12 h-12 border-4 border-accent-main border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!wedding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF7F2] via-[#FDF2F4] to-[#F2D4C6] p-6">
        <div className="glass-card p-10 text-center max-w-md">
          <VivahaLogo size="md" showText={false} />
          <h2 className="text-2xl font-bold text-gray-900 mt-6 mb-2 font-display">Invitation Not Found</h2>
          <p className="text-gray-800">This wedding invitation link is invalid or has expired.</p>
        </div>
      </div>
    );
  }

  // ─── DECLINED SCREEN ───
  if (declined && step !== 2) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF7F2] via-[#FDF2F4] to-[#F2D4C6] p-6 grain-overlay">
        <MandalaBackground />
        <div className="relative z-10 max-w-lg w-full">
          <div className="glass-card p-10 text-center overflow-hidden">
            {/* Decorative top border */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>

            <div className="w-20 h-20 rounded-full bg-maroon-soft/60 flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">💔</span>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 font-display mb-3">We'll Miss You!</h2>
            <p className="text-gray-800 leading-relaxed mb-2">
              We understand you won't be able to make it to
            </p>
            <p className="text-lg font-bold text-accent-main font-display mb-4">
              {wedding.bride_name} & {wedding.groom_name}'s Wedding
            </p>
            <p className="text-gray-800 text-sm mb-8">
              Your blessings mean the world to us. We hope to celebrate with you another time.
            </p>

            {canChangeRsvp && (
              <div className="border-t border-gray-200/60 pt-6">
                <p className="text-sm text-gray-800 mb-4">
                  Changed your mind? You can update your RSVP anytime before <span className="font-semibold text-accent-main">{weddingDate.toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </p>
                <button
                  onClick={handleChangeMind}
                  className="btn-primary"
                >
                  I'll Be There!
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── CONFIRMATION SCREEN ───
  if (step === 5) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FFF7F2] via-[#FDF2F4] to-[#F2D4C6] p-6 grain-overlay">
        <MandalaBackground />
        <div className="relative z-10 max-w-lg w-full">
          <div className="glass-card p-10 text-center overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-green-400 via-emerald-500 to-green-600"></div>

            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 font-display mb-3">You're All Set!</h2>
            <p className="text-gray-900 leading-relaxed mb-2">
              Thank you for confirming, <span className="font-bold">{form.name}</span>!
            </p>
            <p className="text-gray-800 text-sm mb-6">
              We can't wait to celebrate with you at
            </p>
            <div className="glass-card p-5 bg-gradient-to-br from-maroon-soft/30 to-transparent mb-6 inline-block">
              <p className="text-xl font-bold text-accent-main font-display">
                {wedding.bride_name} & {wedding.groom_name}
              </p>
              <p className="text-sm text-gray-900 mt-1">
                {weddingDate?.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                {' '}&bull; {wedding.venue_city}
              </p>
            </div>

            <div className="text-sm text-gray-800">
              <p>A confirmation has been noted. See you there!</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF7F2] via-[#FDF2F4] to-[#F2D4C6] grain-overlay">
      <MandalaBackground />

      <div className="relative z-10 max-w-xl mx-auto px-4 py-8 sm:py-12">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <VivahaLogo size="sm" showText={false} />
        </div>

        {/* ─── STEP 0: WELCOME ─── */}
        {step === 0 && (
          <div className="glass-card overflow-hidden text-center">
            <div className="h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>

            <div className="p-8 sm:p-10">
              {/* Ornamental divider */}
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="h-px w-16 bg-gradient-to-r from-transparent to-accent-main/40"></div>
                <svg className="w-6 h-6 text-accent-main/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <circle cx="12" cy="12" r="10" strokeDasharray="2 2" />
                  <circle cx="12" cy="12" r="5" strokeDasharray="1 1" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
                <div className="h-px w-16 bg-gradient-to-l from-transparent to-accent-main/40"></div>
              </div>

              <p className="text-sm uppercase tracking-[0.25em] text-gray-900 font-semibold mb-4">You are invited to</p>

              <h1 className="text-4xl sm:text-5xl font-display font-bold text-gray-900 tracking-tight leading-tight mb-2">
                {wedding.bride_name}
              </h1>
              <p className="text-accent-main text-2xl font-display mb-2">&</p>
              <h1 className="text-4xl sm:text-5xl font-display font-bold text-gray-900 tracking-tight leading-tight mb-6">
                {wedding.groom_name}
              </h1>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-maroon-soft/40 text-accent-main text-sm font-semibold mb-6">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {weddingDate?.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </div>

              <div className="flex items-center justify-center gap-2 text-gray-800 text-sm mb-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {wedding.venue_city}
              </div>

              <p className="text-sm text-gray-800 mb-1">{wedding.culture} Wedding &bull; {wedding.theme_type} Theme</p>

              {daysUntil > 0 && (
                <div className="mt-6 mb-8">
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-accent-main/5 to-accent-glow/5 border border-accent-main/10">
                    <span className="text-3xl font-bold text-accent-main font-display">{daysUntil}</span>
                    <span className="text-sm text-gray-900 text-left leading-tight">days<br/>to go</span>
                  </div>
                </div>
              )}

              <button
                onClick={() => setStep(1)}
                className="btn-primary w-full text-base py-4 rounded-2xl"
              >
                RSVP Now
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 1: PERSONAL DETAILS ─── */}
        {step === 1 && (
          <div className="glass-card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>
            <StepHeader step={1} total={4} title="Tell Us About You" subtitle="So we can make your experience special" />

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Your Full Name <span className="text-accent-glow">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Email Address <span className="text-accent-glow">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="your@email.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">How do you know us?</label>
                <PillSelect options={RELATIONSHIPS} value={form.relationship} onChange={(v) => handleChange('relationship', v)} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Which side?</label>
                <PillSelect options={SIDES} value={form.side} onChange={(v) => handleChange('side', v)} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">Your City</label>
                <input
                  type="text"
                  value={form.origin_city}
                  onChange={(e) => handleChange('origin_city', e.target.value)}
                  placeholder="e.g. Mumbai, Bangalore, London"
                  className={inputClass}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(0)} className="btn-secondary flex-1 py-3 rounded-2xl">
                  Back
                </button>
                <button
                  onClick={async () => {
                    if (!form.name || !form.email) return;
                    await checkExisting();
                    setStep(2);
                  }}
                  disabled={!form.name || !form.email}
                  className="btn-primary flex-1 py-3 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── STEP 2: RSVP RESPONSE ─── */}
        {step === 2 && (
          <div className="glass-card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>
            <StepHeader step={2} total={4} title="Will You Join Us?" subtitle="We'd love to have you celebrate with us" />

            <div className="p-6 sm:p-8 space-y-6">
              {/* RSVP Options */}
              <div className="space-y-3">
                {[
                  { value: 'accepted', label: 'Yes, I\'ll Be There!', emoji: '🎉', desc: 'Count me in for the celebration', color: 'green' },
                  { value: 'maybe', label: 'Maybe, I\'ll Try', emoji: '🤔', desc: "I'll confirm closer to the date", color: 'yellow' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleChange('rsvp_status', opt.value)}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                      form.rsvp_status === opt.value
                        ? 'border-accent-main bg-maroon-soft/30 shadow-md shadow-accent-main/10'
                        : 'border-gray-200/60 bg-white/60 hover:border-accent-main/20'
                    }`}
                  >
                    <span className="text-3xl">{opt.emoji}</span>
                    <div>
                      <p className="font-bold text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-700">{opt.desc}</p>
                    </div>
                    {form.rsvp_status === opt.value && (
                      <div className="ml-auto w-6 h-6 rounded-full bg-gradient-to-br from-accent-main to-accent-glow flex items-center justify-center">
                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Plus ones */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Bringing anyone along?
                </label>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleChange('plus_ones', Math.max(0, form.plus_ones - 1))}
                    className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    -
                  </button>
                  <span className="text-xl font-bold text-gray-900 w-8 text-center">{form.plus_ones}</span>
                  <button
                    type="button"
                    onClick={() => handleChange('plus_ones', Math.min(5, form.plus_ones + 1))}
                    className="w-10 h-10 rounded-xl border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    +
                  </button>
                  <span className="text-sm text-gray-800">additional guest(s)</span>
                </div>
              </div>

              {/* Events */}
              {events.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Which events will you attend?</label>
                  <div className="space-y-2">
                    {events.map((event) => {
                      const isSelected = (form.events_attending || []).includes(event.name);
                      return (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => handleEventToggle(event.name)}
                          className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-accent-main/40 bg-maroon-soft/30 shadow-sm'
                              : 'border-gray-200/60 bg-white/60 hover:border-accent-main/20'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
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
                            <p className="text-sm font-semibold text-gray-800">{event.name}</p>
                            <p className="text-xs text-gray-700">
                              {new Date(event.datetime).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                              {event.venue && ` — ${event.venue}`}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3 rounded-2xl">
                  Back
                </button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1 py-3 rounded-2xl">
                  Continue
                </button>
              </div>

              {/* Decline option */}
              <div className="text-center pt-2 border-t border-gray-200/40">
                <button
                  onClick={handleDecline}
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors underline underline-offset-2"
                >
                  Sorry, I can't make it
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── STEP 3: TRAVEL & ACCOMMODATION ─── */}
        {step === 3 && (
          <div className="glass-card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>
            <StepHeader step={3} total={4} title="Travel & Stay" subtitle="Help us plan your logistics" />

            <div className="p-6 sm:p-8 space-y-6">
              {/* Travel toggle */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">Will you be traveling to the wedding?</label>
                <div className="flex gap-3">
                  {[
                    { value: true, label: "Yes, I'm traveling" },
                    { value: false, label: "No, I'm local" },
                  ].map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => handleChange('needs_travel', opt.value)}
                      className={`flex-1 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 border ${
                        form.needs_travel === opt.value
                          ? 'bg-gradient-to-r from-maroon-dark to-accent-main text-white border-accent-main shadow-md'
                          : 'bg-white/80 text-gray-900 border-gray-300/60 hover:border-accent-main/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {form.needs_travel && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">Mode of Travel</label>
                    <PillSelect options={TRAVEL_MODES} value={form.travel_mode} onChange={(v) => handleChange('travel_mode', v)} />
                  </div>
                </>
              )}

              {/* Accommodation */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">Where will you stay?</label>
                <div className="space-y-2">
                  {ACCOMMODATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleChange('accommodation_status', opt.value)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                        form.accommodation_status === opt.value
                          ? 'border-accent-main/40 bg-maroon-soft/30 shadow-sm'
                          : 'border-gray-200/60 bg-white/60 hover:border-accent-main/20'
                      }`}
                    >
                      <span className="text-xl">{opt.icon}</span>
                      <span className="text-sm font-semibold text-gray-800">{opt.label}</span>
                      {form.accommodation_status === opt.value && (
                        <div className="ml-auto w-5 h-5 rounded-full bg-gradient-to-br from-accent-main to-accent-glow flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(2)} className="btn-secondary flex-1 py-3 rounded-2xl">
                  Back
                </button>
                <button onClick={() => setStep(4)} className="btn-primary flex-1 py-3 rounded-2xl">
                  Continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ─── STEP 4: PREFERENCES ─── */}
        {step === 4 && (
          <div className="glass-card overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-accent-main via-accent-glow to-accent-light"></div>
            <StepHeader step={4} total={4} title="Almost Done!" subtitle="Just a few more preferences" />

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Dietary Preference</label>
                <PillSelect options={DIETARY_OPTIONS} value={form.dietary_preference} onChange={(v) => handleChange('dietary_preference', v)} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                  Any special requirements?
                </label>
                <textarea
                  value={form.special_needs}
                  onChange={(e) => handleChange('special_needs', e.target.value)}
                  placeholder="Wheelchair access, allergies, elderly care, kids..."
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setStep(3)} className="btn-secondary flex-1 py-3 rounded-2xl">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="btn-primary flex-1 py-3 rounded-2xl flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Confirming...
                    </>
                  ) : (
                    'Confirm RSVP'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-xs text-gray-700">
            Vivaha Wedding OS &bull; Built with love for Indian Weddings
          </p>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-components ───

const StepHeader = ({ step, total, title, subtitle }) => (
  <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-gray-200/40 bg-gradient-to-r from-maroon-soft/20 to-transparent">
    <div className="flex items-center justify-between mb-3">
      <p className="text-xs font-semibold text-gray-900 uppercase tracking-wider">Step {step} of {total}</p>
      <div className="flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i < step ? 'w-8 bg-gradient-to-r from-accent-main to-accent-glow' : 'w-4 bg-gray-300/50'
            }`}
          />
        ))}
      </div>
    </div>
    <h2 className="text-2xl font-bold text-gray-900 font-display">{title}</h2>
    {subtitle && <p className="text-sm text-gray-800 mt-1">{subtitle}</p>}
  </div>
);

const MandalaBackground = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden">
    {/* Top-right mandala */}
    <svg
      className="absolute -top-20 -right-20 w-80 h-80 text-accent-main/[0.04]"
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.5"
    >
      <circle cx="100" cy="100" r="90" />
      <circle cx="100" cy="100" r="70" />
      <circle cx="100" cy="100" r="50" />
      <circle cx="100" cy="100" r="30" />
      {Array.from({ length: 12 }).map((_, i) => (
        <line
          key={i}
          x1="100"
          y1="10"
          x2="100"
          y2="190"
          transform={`rotate(${i * 15} 100 100)`}
        />
      ))}
    </svg>
    {/* Bottom-left mandala */}
    <svg
      className="absolute -bottom-16 -left-16 w-64 h-64 text-accent-main/[0.03]"
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.5"
    >
      <circle cx="100" cy="100" r="90" />
      <circle cx="100" cy="100" r="60" />
      <circle cx="100" cy="100" r="30" />
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1="100"
          y1="10"
          x2="100"
          y2="190"
          transform={`rotate(${i * 22.5} 100 100)`}
        />
      ))}
    </svg>
  </div>
);

export default RSVPInvite;
