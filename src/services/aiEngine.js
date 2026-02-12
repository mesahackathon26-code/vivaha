import { supabase } from './supabaseClient';

/**
 * AI Orchestration Engine for Vivaha Wedding OS
 *
 * This engine analyzes wedding operational state in real-time:
 * - Computes risk scores for events
 * - Identifies operational risks
 * - Suggests mitigation strategies
 */

export const analyzeWeddingOperations = async (weddingId, llmApiKey = null) => {
  try {
    // Fetch all operational data
    const [eventsRes, guestsRes, vendorsRes, transportRes] = await Promise.all([
      supabase.from('events').select('*').eq('wedding_id', weddingId),
      supabase.from('guests').select('*').eq('wedding_id', weddingId),
      supabase.from('vendors').select('*').eq('wedding_id', weddingId),
      supabase.from('transport').select('*').eq('wedding_id', weddingId),
    ]);

    const events = eventsRes.data || [];
    const guests = guestsRes.data || [];
    const vendors = vendorsRes.data || [];
    const transport = transportRes.data || [];

    // Build structured context for LLM
    const operationalContext = {
      events: events.map(e => ({
        id: e.id,
        name: e.name,
        datetime: e.datetime,
        venue: e.venue,
        current_risk_score: e.risk_score,
      })),
      guests: {
        total: guests.length,
        needing_pickup: guests.filter(g => g.pickup_required).length,
        vip_guests: guests.filter(g => g.vip_level > 0).length,
        elderly_guests: guests.filter(g => g.elderly).length,
      },
      vendors: vendors.map(v => ({
        name: v.name,
        category: v.category,
        status: v.status,
        delay_minutes: v.eta_delay_minutes,
      })),
      transport: {
        total_vehicles: transport.length,
        total_capacity: transport.reduce((sum, t) => sum + (t.capacity || 0), 0),
      },
    };

    // If LLM API key is provided, call actual AI service
    // For now, we'll use rule-based analysis as fallback
    const analysis = await performRuleBasedAnalysis(operationalContext);

    // Update events with new risk scores and AI notes
    for (const eventAnalysis of analysis.events) {
      await supabase
        .from('events')
        .update({
          risk_score: eventAnalysis.risk_score,
          ai_notes: eventAnalysis.ai_notes,
        })
        .eq('id', eventAnalysis.event_id);
    }

    return {
      success: true,
      analysis,
      summary: analysis.overall_summary,
    };
  } catch (error) {
    console.error('AI Engine Error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Rule-based analysis (fallback when LLM API not available)
 */
const performRuleBasedAnalysis = async (context) => {
  const eventAnalyses = [];
  const now = new Date();

  for (const event of context.events) {
    let riskScore = 0;
    const risks = [];
    const mitigations = [];

    const eventTime = new Date(event.datetime);
    const hoursUntilEvent = (eventTime - now) / (1000 * 60 * 60);

    // Risk factor 1: Vendor delays
    const delayedVendors = context.vendors.filter(v => v.status === 'delayed');
    if (delayedVendors.length > 0) {
      riskScore += delayedVendors.length * 15;
      risks.push(`${delayedVendors.length} vendor(s) delayed`);
      delayedVendors.forEach(v => {
        risks.push(`${v.category} delayed by ${v.delay_minutes} minutes`);
      });
      mitigations.push('Contact delayed vendors for updated ETA');
      mitigations.push('Prepare contingency plans for affected services');
    }

    // Risk factor 2: Transport capacity
    const guestsNeedingPickup = context.guests.needing_pickup;
    const transportCapacity = context.transport.total_capacity;
    if (guestsNeedingPickup > transportCapacity) {
      const shortfall = guestsNeedingPickup - transportCapacity;
      riskScore += Math.min(30, shortfall * 2);
      risks.push(`Transport shortfall: ${shortfall} seats`);
      mitigations.push(`Arrange ${Math.ceil(shortfall / 12)} additional vehicles`);
      mitigations.push('Stagger pickup times to optimize capacity');
    }

    // Risk factor 3: Time proximity
    if (hoursUntilEvent > 0 && hoursUntilEvent < 24) {
      riskScore += 10;
      risks.push('Event within 24 hours - final preparations critical');
      mitigations.push('Conduct final vendor confirmations');
      mitigations.push('Send event reminders to guests');
    }

    // Risk factor 4: VIP and elderly guests
    if (context.guests.vip_guests > 0 || context.guests.elderly_guests > 0) {
      riskScore += 5;
      risks.push(`${context.guests.vip_guests} VIP and ${context.guests.elderly_guests} elderly guests require special attention`);
      mitigations.push('Ensure priority seating and assistance arrangements');
    }

    // Risk factor 5: Vendor completion status
    const completedVendors = context.vendors.filter(v => v.status === 'completed');
    if (hoursUntilEvent < 2 && completedVendors.length < context.vendors.length * 0.7) {
      riskScore += 20;
      risks.push('Less than 70% vendors completed setup with < 2 hours to event');
      mitigations.push('Urgent: Accelerate vendor coordination');
    }

    // Cap risk score at 100
    riskScore = Math.min(100, Math.max(0, riskScore));

    // Generate AI notes
    const aiNotes = [
      `Risk Assessment: ${riskScore >= 70 ? 'HIGH' : riskScore >= 40 ? 'MODERATE' : 'LOW'}`,
      '',
      'Identified Risks:',
      ...risks.map(r => `• ${r}`),
      '',
      'Recommended Actions:',
      ...mitigations.map(m => `• ${m}`),
    ].join('\n');

    eventAnalyses.push({
      event_id: event.id,
      event_name: event.name,
      risk_score: riskScore,
      ai_notes: aiNotes,
      risks,
      mitigations,
    });
  }

  // Calculate overall summary
  const avgRiskScore = eventAnalyses.length > 0
    ? Math.round(eventAnalyses.reduce((sum, e) => sum + e.risk_score, 0) / eventAnalyses.length)
    : 0;

  const criticalEvents = eventAnalyses.filter(e => e.risk_score >= 70).length;

  return {
    events: eventAnalyses,
    overall_summary: {
      average_risk_score: avgRiskScore,
      critical_events: criticalEvents,
      total_events: eventAnalyses.length,
      delayed_vendors: context.vendors.filter(v => v.status === 'delayed').length,
      transport_utilization: context.transport.total_capacity > 0
        ? Math.round((context.guests.needing_pickup / context.transport.total_capacity) * 100)
        : 0,
    },
  };
};

/**
 * LLM-based analysis (when API key is available)
 * Integrates with OpenAI/Anthropic/other LLM providers
 */
export const performLLMAnalysis = async (context, apiKey, provider = 'openai') => {
  const prompt = `
Analyze this Indian wedding operational state and provide risk assessment:

${JSON.stringify(context, null, 2)}

For each event, provide:
1. Risk score (0-100)
2. List of operational risks
3. Specific mitigation recommendations

Focus on:
- Vendor delays and their cascade effects
- Transport logistics and guest arrival coordination
- VIP and elderly guest special requirements
- Time-sensitive preparation milestones

Return structured JSON with event-level analyses.
  `;

  // Implementation would call actual LLM API here
  // For demo purposes, we fall back to rule-based analysis
  console.log('LLM Analysis would be performed here with prompt:', prompt);

  return performRuleBasedAnalysis(context);
};

export default {
  analyzeWeddingOperations,
  performLLMAnalysis,
};
