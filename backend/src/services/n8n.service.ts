import axios from 'axios';

export class N8nService {
  private webhookUrl: string;

  constructor() {
    this.webhookUrl = process.env.N8N_WEBHOOK_URL || 'https://arias1245.app.n8n.cloud/webhook/2fa-telegram';
  }

  async sendTwoFactorCode(userId: string, telegramChatId: string, code: string): Promise<boolean> {
    try {
      const response = await axios.post(
        this.webhookUrl,
        {
          userId,
          telegramChatId,
          code,
          timestamp: new Date().toISOString()
        },
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      return response.status === 200;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('[N8N] Error:', error.message);
      }
      return false;
    }
  }

  async checkWebhookHealth(): Promise<boolean> {
    try {
      await axios.head(this.webhookUrl, { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}
