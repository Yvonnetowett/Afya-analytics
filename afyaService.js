const API_BASE_URL = process.env.API_BASE_URL;

class AfyaService {
  constructor() {
    this.credentials = {
      platform_name: process.env.PLATFORM_NAME,
      platform_key: process.env.PLATFORM_KEY,
      platform_secret: process.env.PLATFORM_SECRET,
      callback_url: process.env.CALLBACK_URL,
    };
  }

  async initiateHandshake() {
    try {
      const response = await fetch(`${API_BASE_URL}/initiate-handshake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.credentials)
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data.data;
    } catch (error) {
      this.handleError(error, 'Initiate Handshake');
    }
  }

  async completeHandshake(handshakeToken) {
    try {
      const payload = {
        handshake_token: handshakeToken,
        platform_key: this.credentials.platform_key,
      };

      const response = await fetch(`${API_BASE_URL}/complete-handshake`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data.data;
    } catch (error) {
      this.handleError(error, 'Complete Handshake');
    }
  }

  handleError(error, context) {
    console.error(`[${context}] Error:`, error.message);
    throw new Error(`${context} failed: ${error.message}`);
  }
}

module.exports = new AfyaService();
