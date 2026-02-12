import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import DashboardLayout from '../layout/DashboardLayout';
import { supabase } from '../services/supabaseClient';

const VendorDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [wedding, setWedding] = useState(null);
  const [vendorEntries, setVendorEntries] = useState([]);
  const [events, setEvents] = useState([]);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    fetchVendorData();
  }, []);

  const fetchVendorData = async () => {
    try {
      setLoading(true);

      // Fetch all vendor entries for this email (may have multiple across events)
      const { data: vendors } = await supabase
        .from('vendors')
        .select('*')
        .eq('contact_email', user.email)
        .order('event_name');

      if (vendors && vendors.length > 0) {
        setVendorEntries(vendors);

        const weddingId = vendors[0].wedding_id;
        const [weddingRes, eventsRes] = await Promise.all([
          supabase.from('weddings').select('*').eq('id', weddingId).single(),
          supabase.from('events').select('*').eq('wedding_id', weddingId).order('datetime'),
        ]);

        setWedding(weddingRes.data);
        setEvents(eventsRes.data || []);
      }
    } catch (error) {
      console.error('Error fetching vendor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (vendorId, newStatus, delayMinutes = 0) => {
    try {
      setUpdating(vendorId);

      const updates = {
        status: newStatus,
        eta_delay_minutes: newStatus === 'delayed' ? delayMinutes : 0,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('vendors')
        .update(updates)
        .eq('id', vendorId);

      if (error) throw error;

      setVendorEntries(prev =>
        prev.map(v => v.id === vendorId ? { ...v, ...updates } : v)
      );
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'confirmed': return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', label: 'Confirmed' };
      case 'setup_in_progress': return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200', label: 'Setup In Progress' };
      case 'delayed': return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', label: 'Delayed' };
      case 'completed': return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', label: 'Completed' };
      case 'cancelled': return { bg: 'bg-gray-100', text: 'text-gray-500', border: 'border-gray-200', label: 'Cancelled' };
      case 'pending': return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200', label: 'Pending' };
      default: return { bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-200', label: status };
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '—';
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  };

  const paymentColor = (status) => {
    switch (status) {
      case 'fully_paid': return 'bg-green-100 text-green-700 border-green-200';
      case 'advance_paid': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'partially_paid': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'not_paid': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Vendor Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-accent-main border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (vendorEntries.length === 0) {
    return (
      <DashboardLayout title="Vendor Dashboard">
        <div className="glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-text-main mb-4">Vendor Not Found</h2>
          <p className="text-text-muted">
            We couldn't find your vendor information. Please contact the wedding organizer.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  // Use first entry for basic info
  const primaryVendor = vendorEntries[0];
  const totalQuoted = vendorEntries.reduce((s, v) => s + (parseFloat(v.amount_quoted) || 0), 0);
  const totalPaid = vendorEntries.reduce((s, v) => s + (parseFloat(v.amount_paid) || 0), 0);

  return (
    <DashboardLayout title={wedding ? `${wedding.bride_name} & ${wedding.groom_name}'s Wedding` : 'Vendor Dashboard'}>
      <div className="space-y-6">
        {/* Vendor Header */}
        <div className="glass-card p-6 border-l-4 border-accent-main/30 bg-gradient-to-r from-maroon-soft/20 to-transparent">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-1 font-display">
                {primaryVendor.contact_person || primaryVendor.name}
              </h2>
              <p className="text-gray-700 font-medium mb-3">{primaryVendor.name}</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                  {vendorEntries.length} event{vendorEntries.length > 1 ? 's' : ''} assigned
                </span>
                <span className="px-3 py-1 text-xs rounded-full bg-gray-100 text-gray-700">
                  {primaryVendor.contact_phone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Overview */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Summary</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-1">Total Quoted</p>
              <p className="text-xl font-bold text-gray-900">{formatCurrency(totalQuoted)}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-1">Received</p>
              <p className="text-xl font-bold text-green-700">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-1">Balance</p>
              <p className="text-xl font-bold text-orange-700">{formatCurrency(totalQuoted - totalPaid)}</p>
            </div>
          </div>
          <div className="mt-3 w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div className="bg-green-500 h-full" style={{ width: `${totalQuoted > 0 ? (totalPaid / totalQuoted) * 100 : 0}%` }} />
          </div>
          <p className="text-xs text-gray-500 mt-1">{totalQuoted > 0 ? Math.round((totalPaid / totalQuoted) * 100) : 0}% received</p>
        </div>

        {/* Event-wise Assignments */}
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4 font-display">Your Assignments</h3>
          <div className="space-y-4">
            {vendorEntries.map(vendor => {
              const statusConfig = getStatusConfig(vendor.status);
              const matchingEvent = events.find(e => e.name === vendor.event_name);
              const eventDate = matchingEvent ? new Date(matchingEvent.datetime) : null;
              const isPast = eventDate && eventDate < new Date();

              return (
                <div key={vendor.id} className={`glass-card p-6 ${isPast ? 'opacity-60' : ''} ${
                  vendor.status === 'delayed' ? 'border-l-4 border-red-400' :
                  vendor.status === 'completed' ? 'border-l-4 border-blue-400' :
                  'border-l-4 border-green-400'
                }`}>
                  {/* Event + Status Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{vendor.event_name}</h4>
                      <p className="text-sm text-gray-600">{vendor.category}</p>
                      {eventDate && (
                        <p className="text-sm text-gray-500 mt-1">
                          {eventDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                          {' at '}
                          {eventDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                      {matchingEvent?.venue && (
                        <p className="text-xs text-gray-500">{matchingEvent.venue}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-xs rounded-full border ${statusConfig.border} ${statusConfig.bg} ${statusConfig.text} font-medium`}>
                        {statusConfig.label}
                      </span>
                      {vendor.status === 'delayed' && vendor.eta_delay_minutes > 0 && (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-700 font-semibold">
                          +{vendor.eta_delay_minutes} min
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Schedule + Payment Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 uppercase mb-1">Setup Time</p>
                      <p className="text-sm font-medium text-gray-900">{vendor.setup_time || '—'}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 uppercase mb-1">Delivery Deadline</p>
                      <p className="text-sm font-medium text-gray-900">{vendor.delivery_deadline || '—'}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 uppercase mb-1">Payment</p>
                      <p className="text-sm font-medium text-gray-900">
                        {formatCurrency(vendor.amount_paid)} / {formatCurrency(vendor.amount_quoted)}
                      </p>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full border ${paymentColor(vendor.payment_status)}`}>
                        {(vendor.payment_status || '').replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Special Instructions */}
                  {vendor.special_instructions && (
                    <div className="p-3 bg-blue-50 rounded-lg mb-4 border border-blue-100">
                      <p className="text-xs font-semibold text-blue-800 mb-1">Special Instructions</p>
                      <p className="text-sm text-blue-700">{vendor.special_instructions}</p>
                    </div>
                  )}

                  {/* Status Update Buttons */}
                  {!isPast && vendor.status !== 'cancelled' && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500 w-full mb-1">Update status:</p>
                      {vendor.status !== 'confirmed' && (
                        <button
                          onClick={() => handleStatusUpdate(vendor.id, 'confirmed')}
                          disabled={updating === vendor.id}
                          className="px-3 py-1.5 text-xs rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors disabled:opacity-50"
                        >
                          Confirmed
                        </button>
                      )}
                      {vendor.status !== 'setup_in_progress' && (
                        <button
                          onClick={() => handleStatusUpdate(vendor.id, 'setup_in_progress')}
                          disabled={updating === vendor.id}
                          className="px-3 py-1.5 text-xs rounded-lg bg-orange-100 text-orange-700 hover:bg-orange-200 transition-colors disabled:opacity-50"
                        >
                          Setup Started
                        </button>
                      )}
                      {vendor.status !== 'delayed' && (
                        <button
                          onClick={() => {
                            const mins = prompt('Enter delay in minutes:');
                            if (mins && !isNaN(mins)) {
                              handleStatusUpdate(vendor.id, 'delayed', parseInt(mins));
                            }
                          }}
                          disabled={updating === vendor.id}
                          className="px-3 py-1.5 text-xs rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors disabled:opacity-50"
                        >
                          Report Delay
                        </button>
                      )}
                      {vendor.status !== 'completed' && (
                        <button
                          onClick={() => handleStatusUpdate(vendor.id, 'completed')}
                          disabled={updating === vendor.id}
                          className="px-3 py-1.5 text-xs rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors disabled:opacity-50"
                        >
                          Mark Completed
                        </button>
                      )}
                      {updating === vendor.id && (
                        <div className="w-5 h-5 border-2 border-accent-main border-t-transparent rounded-full animate-spin ml-2"></div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Full Event Schedule */}
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Full Event Schedule</h3>
          <div className="space-y-3">
            {events.map((event, index) => {
              const eventDate = new Date(event.datetime);
              const isPast = eventDate < new Date();
              const isAssigned = vendorEntries.some(v => v.event_name === event.name);

              return (
                <div
                  key={event.id}
                  className={`p-4 rounded-lg border ${isPast ? 'bg-gray-50/50 opacity-50 border-gray-200' : isAssigned ? 'bg-accent-main/5 border-accent-main/20' : 'bg-gray-50 border-gray-200'}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full ${isPast ? 'bg-gray-200' : isAssigned ? 'bg-accent-main/20' : 'bg-gray-200'} flex items-center justify-center`}>
                        <span className={`text-sm font-bold ${isPast ? 'text-gray-400' : isAssigned ? 'text-accent-light' : 'text-gray-500'}`}>
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-gray-900">{event.name}</h4>
                        <p className="text-xs text-gray-600">
                          {eventDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                          {' at '}
                          {eventDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          {' — '}
                          {event.venue}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isAssigned && (
                        <span className="px-2 py-1 text-xs rounded-full bg-accent-main/10 text-accent-light font-medium">Your Event</span>
                      )}
                      {isPast && (
                        <span className="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-500">Past</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Important Reminders */}
        <div className="glass-card p-6 bg-gradient-to-br from-blue-500/10 to-transparent border-l-4 border-blue-500">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">Important Reminders</h4>
              <ul className="text-sm text-gray-700 space-y-2 font-medium">
                <li>Arrive at the venue according to your setup time for each event</li>
                <li>Update your status immediately if you encounter any delays</li>
                <li>Coordinate with other vendors through the event organizer</li>
                <li>Contact the organizer for any last-minute changes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default VendorDashboard;
