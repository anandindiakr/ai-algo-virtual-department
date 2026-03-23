// Simple serverless handler - NO external dependencies needed
module.exports = (req, res) => {
  const path = req.url || '/';
  
  // Health check
  if (path === '/api/health' || path === '/api/' || path === '/api') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      status: 'ok',
      message: 'AI Algo Virtual Department API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    }));
    return;
  }
  
  // Twilio voice webhook
  if (path === '/api/twilio/voice' && req.method === 'POST') {
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna">Thank you for calling AI Algo, your AI-powered virtual department. I'm your AI receptionist. How may I assist you today?</Say>
  <Gather input="speech" language="en-US" action="/api/twilio/process-speech">
    <Say>Please say something after the beep.</Say>
  </Gather>
</Response>`;
    
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/xml');
    res.end(twiml);
    return;
  }
  
  // Twilio process speech
  if (path === '/api/twilio/process-speech' && req.method === 'POST') {
    const speechResult = req.body?.SpeechResult || 'no speech detected';
    
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>You said: ${speechResult}. Thank you for calling AI Algo.</Say>
  <Hangup/>
</Response>`;
    
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/xml');
    res.end(twiml);
    return;
  }
  
  // Twilio status callback
  if (path === '/api/twilio/status' && req.method === 'POST') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ received: true }));
    return;
  }
  
  // Active calls endpoint
  if (path === '/api/twilio/active-calls') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      calls: [],
      count: 0,
      message: 'Call monitoring active'
    }));
    return;
  }
  
  // Default response
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    message: 'AI Algo Virtual Department API',
    endpoints: [
      '/api/health',
      '/api/twilio/voice',
      '/api/twilio/status',
      '/api/twilio/active-calls'
    ]
  }));
};
