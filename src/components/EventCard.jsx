import React from 'react';

const EventCard = ({ event }) => {
  const getRiskColor = (score) => {
    if (!score) return { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' };
    if (score >= 70) return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' };
    if (score >= 40) return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' };
    return { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' };
  };

  const getRiskLabel = (score) => {
    if (!score) return 'Unknown';
    if (score >= 70) return 'High Risk';
    if (score >= 40) return 'Moderate';
    return 'Low Risk';
  };

  const formatDateTime = (datetime) => {
    const date = new Date(datetime);
    return {
      date: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      dayOfWeek: date.toLocaleDateString('en-IN', { weekday: 'long' }),
    };
  };

  const colors = getRiskColor(event.risk_score);
  const riskLabel = getRiskLabel(event.risk_score);
  const { date, time, dayOfWeek } = formatDateTime(event.datetime);

  // Parse AI notes into bullet points
  const aiNotes = event.ai_notes ? event.ai_notes.split('\n').filter(note => note.trim()) : [];

  return (
    <div className="glass-card p-5 hover:shadow-lg transition-all duration-200 border-l-2 border-accent-main/20 hover:border-accent-main/40">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{event.name}</h3>
          <p className="text-sm text-gray-600 font-medium">{dayOfWeek}</p>
        </div>
        <div className={`px-3 py-1 rounded-lg border ${colors.border} ${colors.bg} ${colors.text} text-xs font-medium`}>
          Risk: {event.risk_score || 'N/A'}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-gray-900 font-medium">{date}</span>
          <span className="text-gray-400">•</span>
          <span className="text-gray-900 font-medium">{time}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="text-gray-800 font-medium">{event.venue || 'Venue TBD'}</span>
        </div>
      </div>

      {aiNotes.length > 0 && (
        <div className={`p-3 rounded-lg border ${colors.border} ${colors.bg} mt-4`}>
          <div className="flex items-start gap-2 mb-2">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <p className="text-xs font-bold mb-1 text-gray-900">AI Analysis:</p>
              <ul className="text-xs space-y-1 text-gray-700">
                {aiNotes.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-1">
                    <span>•</span>
                    <span>{note.replace(/^[•\-*]\s*/, '')}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventCard;
