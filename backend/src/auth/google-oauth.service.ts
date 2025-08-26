import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import * as jwt from 'jsonwebtoken';

type StatePayload = { mode: 'login' | 'connect'; uid?: number };

@Injectable()
export class GoogleOAuthService {
  private client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI
  );

  getAuthUrl(state: StatePayload) {
    const scopes = [
      'openid', 'email', 'profile',
      'https://www.googleapis.com/auth/calendar.events'
    ];
    const stateJwt = jwt.sign(state, process.env.JWT_SECRET!, { expiresIn: '10m' });
    return this.client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
      include_granted_scopes: true,
      state: stateJwt,
    });
  }

  async exchangeCode(code: string) {
    const { tokens } = await this.client.getToken(code);
    const oauth2 = google.oauth2('v2');
    this.client.setCredentials(tokens);
    const me = await oauth2.userinfo.get({ auth: this.client });
    return { tokens, profile: me.data };
  }

  decodeState(stateJwt: string): StatePayload {
    return jwt.verify(stateJwt, process.env.JWT_SECRET!) as StatePayload;
  }
}
