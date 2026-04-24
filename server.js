const express = require('express');
const afyaService = require('./afyaService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let latestStatus = {
    step: 'Idle',
    handshakeToken: null,
    expiry: null,
    accessToken: null,
    error: null,
    timestamp: null,
    callbackData: null,
    interactions: {
        initiate: { request: null, response: null },
        complete: { request: null, response: null }
    }
};

app.get('/', (req, res) => {
            res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Afyanalytics Integration Dashboard</title>
              <style>
                :root {
                  --primary: #2563eb;
                  --success: #16a34a;
                  --error: #dc2626;
                  --bg: #f8fafc;
                  --card: #ffffff;
                  --text: #1e293b;
                  --text-muted: #64748b;
                  --border: #e2e8f0;
                  --code-bg: #1e293b;
                  --code-text: #f8fafc;
                }
                
                body { 
                  font-family: 'Inter', -apple-system, sans-serif; 
                  background: var(--bg); 
                  color: var(--text); 
                  margin: 0; 
                  display: flex; 
                  justify-content: center; 
                  padding: 40px 20px;
                }
            
                .container { max-width: 900px; width: 100%; }
                
                header { margin-bottom: 32px; text-align: center; }
                header h1 { margin: 0; font-size: 26px; font-weight: 700; color: var(--text); }
                header p { margin: 8px 0 0; color: var(--text-muted); }
            
                .card { 
                  background: var(--card); 
                  border: 1px solid var(--border); 
                  border-radius: 12px; 
                  padding: 32px; 
                  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); 
                  margin-bottom: 24px;
                }
            
                .status-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
            
                .status-badge {
                  display: inline-block;
                  padding: 6px 16px;
                  border-radius: 9999px;
                  font-size: 13px;
                  font-weight: 600;
                  text-transform: uppercase;
                  background: #f1f5f9;
                  color: #475569;
                }
            
                .status-badge.active { background: #dbeafe; color: #1e40af; }
                .status-badge.success { background: #dcfce7; color: #166534; }
                .status-badge.error { background: #fee2e2; color: #991b1b; }
            
                .interaction-log { margin-top: 32px; border-top: 2px solid var(--border); padding-top: 32px; }
                .interaction-step { margin-bottom: 40px; }
                .interaction-step h3 { font-size: 18px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
                .interaction-step h3 span { font-size: 12px; background: #e2e8f0; padding: 2px 8px; border-radius: 4px; color: #475569; }
            
                /* SINGLE COLUMN STACKED LAYOUT - removed grid, using flex column */
                .docs-stack {
                  display: flex;
                  flex-direction: column;
                  gap: 20px;
                }
                
                .doc-item {
                  display: flex;
                  flex-direction: column;
                  width: 100%;
                }
                
                .doc-label {
                  font-size: 12px;
                  font-weight: 700;
                  color: var(--text-muted);
                  text-transform: uppercase;
                  margin-bottom: 8px;
                  letter-spacing: 0.5px;
                }
                
                pre { 
                  background: var(--code-bg); 
                  color: var(--code-text); 
                  padding: 16px; 
                  border-radius: 8px; 
                  font-size: 13px; 
                  line-height: 1.5;
                  overflow-x: auto; 
                  margin: 0;
                  font-family: 'JetBrains Mono', 'Fira Code', monospace;
                  border: 1px solid rgba(255,255,255,0.1);
                  white-space: pre-wrap;
                  word-wrap: break-word;
                }
            
                .action-bar { 
                  position: sticky; 
                  bottom: 20px; 
                  background: rgba(255,255,255,0.9); 
                  backdrop-filter: blur(8px);
                  padding: 16px 24px; 
                  border-radius: 12px; 
                  border: 1px solid var(--border);
                  display: flex; 
                  justify-content: space-between; 
                  align-items: center;
                  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
                }
                
                button { 
                  background: var(--primary); 
                  color: white; 
                  border: none; 
                  padding: 12px 28px; 
                  border-radius: 8px; 
                  font-weight: 600; 
                  cursor: pointer; 
                  transition: all 0.2s;
                  box-shadow: 0 4px 6px -1px rgba(37, 99, 235, 0.2);
                }
                
                button:hover { opacity: 0.9; transform: translateY(-1px); box-shadow: 0 6px 8px -1px rgba(37, 99, 235, 0.3); }
                button:active { transform: translateY(0); }
            
                .method-post { color: #fbbf24; font-weight: bold; }
            
                @media (max-width: 768px) {
                  .container { max-width: 100%; }
                  .card { padding: 20px; }
                }
              </style>
            </head>
            <body>
              <div class="container">
                <header>
                  <h1>Afyanalytics Integration Dashboard</h1>
                </header>
            
                <div class="card">
                  <div class="status-header">
                    <div class="status-badge ${latestStatus.error ? 'error' : (latestStatus.accessToken ? 'success' : 'active')}">
                      Current Status: ${latestStatus.step}
                    </div>
                    <div style="font-size: 13px; color: var(--text-muted)">
                      Updated: ${latestStatus.timestamp ? new Date(latestStatus.timestamp).toLocaleTimeString() : 'Never'}
                    </div>
                  </div>
            
                  <div class="interaction-log">
                    <!-- Step 1: Initiate Handshake - STACKED VERTICALLY -->
                    <div class="interaction-step">
                      <h3>Step 1: Initiate Handshake <span class="method-post">POST</span> <span>/initiate-handshake</span></h3>
                      ${latestStatus.interactions.initiate.request ? `
                        <div class="docs-stack">
                          <div class="doc-item">
                            <div class="doc-label">Request Payload</div>
                            <pre>${JSON.stringify(latestStatus.interactions.initiate.request, null, 2)}</pre>
                          </div>
                          <div class="doc-item">
                            <div class="doc-label">Response</div>
                            <pre>${JSON.stringify(latestStatus.interactions.initiate.response, null, 2)}</pre>
                          </div>
                        </div>
                      ` : '<p style="color: var(--text-muted); font-size: 14px; font-style: italic;">Awaiting execution...</p>'}
                    </div>
            
                    <!-- Step 2: Complete Handshake - STACKED VERTICALLY -->
                    <div class="interaction-step">
                      <h3>Step 2: Complete Handshake <span class="method-post">POST</span> <span>/complete-handshake</span></h3>
                      ${latestStatus.interactions.complete.request ? `
                        <div class="docs-stack">
                          <div class="doc-item">
                            <div class="doc-label">Request Payload</div>
                            <pre>${JSON.stringify(latestStatus.interactions.complete.request, null, 2)}</pre>
                          </div>
                          <div class="doc-item">
                            <div class="doc-label"> Response</div>
                            <pre>${JSON.stringify(latestStatus.interactions.complete.response, null, 2)}</pre>
                          </div>
                        </div>
                      ` : '<p style="color: var(--text-muted); font-size: 14px; font-style: italic;">Awaiting execution...</p>'}
                    </div>
                  </div>
                </div>
            
                <!-- Webhook Activity - STACKED VERTICALLY -->
                ${latestStatus.callbackData ? `
                  <div class="card" style="border-left: 4px solid var(--primary)">
                    <h3 style="margin-top: 0">📡 Webhook Activity (Callback)</h3>
                    <div class="docs-stack">
                      <div class="doc-item">
                        <div class="doc-label">ℹ️ Metadata</div>
                        <pre>${JSON.stringify({ 
                          method: latestStatus.callbackData.method, 
                          received_at: latestStatus.callbackData.received_at 
                        }, null, 2)}</pre>
                      </div>
                      <div class="doc-item">
                        <div class="doc-label">Payload Received</div>
                        <pre>${JSON.stringify(latestStatus.callbackData.body || latestStatus.callbackData.query, null, 2)}</pre>
                      </div>
                    </div>
                  </div>
                ` : ''}
            
                <div class="action-bar">
                  <div style="font-size: 14px; color: var(--text-muted)">
                    ${latestStatus.accessToken ? '<span style="color: var(--success)">✓ Handshake Complete</span>' : 'Ready to initiate integration'}
                  </div>
                  <form action="/start-handshake" method="POST">
                    <button type="submit">Execute Integration Flow</button>
                  </form>
                </div>
              </div>
            </body>
            </html>
  `);
});

app.post('/start-handshake', async (req, res) => {
  try {
    latestStatus.step = 'Initiating Handshake...';
    latestStatus.timestamp = new Date().toISOString();
    
    latestStatus.interactions.initiate.request = {
      platform_name: process.env.PLATFORM_NAME,
      platform_key: process.env.PLATFORM_KEY,
      platform_secret: process.env.PLATFORM_SECRET,
      callback_url: process.env.CALLBACK_URL
    };

    const handshakeData = await afyaService.initiateHandshake();
    
    latestStatus.interactions.initiate.response = {
      success: true,
      message: "Handshake initiated successfully",
      data: handshakeData
    };

    latestStatus.handshakeToken = handshakeData.handshake_token;
    latestStatus.expiry = handshakeData.expires_at;
    latestStatus.error = null;
    
    latestStatus.step = 'Completing Handshake...';
    
    latestStatus.interactions.complete.request = {
      handshake_token: handshakeData.handshake_token,
      platform_key: process.env.PLATFORM_KEY
    };

    const authData = await afyaService.completeHandshake(handshakeData.handshake_token);
    
    latestStatus.interactions.complete.response = {
      success: true,
      message: "Handshake completed successfully",
      data: authData
    };

    latestStatus.step = 'Authentication Successful';
    latestStatus.accessToken = authData.access_token;
    latestStatus.error = null;
    latestStatus.timestamp = new Date().toISOString();
    
    res.redirect('/');
  } catch (error) {
    latestStatus.step = 'Authentication Failed';
    latestStatus.error = error.message;
    latestStatus.timestamp = new Date().toISOString();
    
    if (latestStatus.interactions.initiate.request && !latestStatus.interactions.initiate.response) {
      latestStatus.interactions.initiate.response = { success: false, error: error.message };
    } else if (latestStatus.interactions.complete.request && !latestStatus.interactions.complete.response) {
      latestStatus.interactions.complete.response = { success: false, error: error.message };
    }
    
    res.redirect('/');
  }
});

app.all('/callback', (req, res) => {
  latestStatus.callbackData = {
    method: req.method,
    headers: req.headers,
    query: req.query,
    body: req.body,
    received_at: new Date().toISOString()
  };
  latestStatus.timestamp = latestStatus.callbackData.received_at;
  res.status(200).json({ success: true, message: 'Callback received' });
});

app.listen(PORT, () => {
  console.log(`[Platform] Dashboard running at http://localhost:${PORT}`);
});