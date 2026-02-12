import React from 'react';

const TransportAlert = ({ totalCapacity, requiredSeats, upcomingArrivals }) => {
  const shortfall = requiredSeats - totalCapacity;
  const isOverloaded = shortfall > 0;

  if (!isOverloaded) return null;

  const recommendedVehicles = Math.ceil(shortfall / 12); // Assuming average 12 seats per vehicle

  return (
    <div className="glass-card p-6 border-l-4 border-red-600 relative overflow-hidden bg-gradient-to-r from-red-50/30 to-transparent">
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-red-500/10 to-transparent rounded-full blur-3xl"></div>
      <div className="flex items-start gap-3 relative z-10">
        <div className="p-2 bg-red-500/20 rounded-lg">
          <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            Transport Shortfall Alert
          </h3>
          <p className="text-sm text-gray-700 mb-3 font-medium">
            Insufficient transport capacity for upcoming arrivals
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 shadow-sm">
              <p className="text-xs text-gray-600 mb-1 font-medium">Total Capacity</p>
              <p className="text-2xl font-bold text-gray-900">{totalCapacity}</p>
            </div>
            <div className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 shadow-sm">
              <p className="text-xs text-gray-600 mb-1 font-medium">Required Seats</p>
              <p className="text-2xl font-bold text-gray-900">{requiredSeats}</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-red-50 to-red-100/50 backdrop-blur-sm rounded-xl border border-red-200/50 shadow-sm">
              <p className="text-xs text-red-700 mb-1 font-medium">Shortfall</p>
              <p className="text-2xl font-bold text-red-600">{shortfall}</p>
            </div>
            <div className="p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 shadow-sm">
              <p className="text-xs text-gray-600 mb-1 font-medium">Arrivals (45 min)</p>
              <p className="text-2xl font-bold text-gray-900">{upcomingArrivals}</p>
            </div>
          </div>

          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
              </svg>
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-400 mb-2">AI Recommendation:</p>
                <ul className="text-sm text-text-main space-y-1">
                  <li>• Add {recommendedVehicles} vehicle{recommendedVehicles > 1 ? 's' : ''} ({Math.ceil(shortfall / recommendedVehicles)} seats each)</li>
                  <li>• Stagger pickup times by 15-20 minutes</li>
                  <li>• Prioritize elderly and VIP guests</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransportAlert;
