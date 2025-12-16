import { Injectable } from '@nestjs/common';

@Injectable()
export class SmsService {
  async send(phone: string, message: string): Promise<void> {
    // Mock implementation: log the message instead of sending a real SMS
    console.log(`SMS sent to ${phone}: ${message}`);
    
    // In a real implementation, you would use an SMS provider like Twilio
    // await this.twilio.messages.create({ to: phone, body: message, from: this.fromNumber });
    
    return Promise.resolve();
  }
}