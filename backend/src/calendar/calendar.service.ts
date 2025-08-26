import { Injectable, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { google } from 'googleapis';

@Injectable()
export class CalendarService {
  constructor(private users: UsersService) {}

  private getClient(refreshToken: string) {
    const client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI,
    );
    client.setCredentials({ refresh_token: refreshToken });
    return google.calendar({ version: 'v3', auth: client });
  }

  async createUserEvent(userId: number, input: {
    summary: string;
    description?: string;
    startISO: string; // '2025-09-01T10:00:00+03:00'
    endISO: string;   // '2025-09-01T11:00:00+03:00'
    timeZone?: string; // 'Europe/Kyiv'
  }) {
    const user = await this.users.findById(userId);
    if (!user?.googleRefreshToken) {
      throw new BadRequestException('Google Calendar not connected');
    }
    const calendar = this.getClient(user.googleRefreshToken);
    const event = {
      summary: input.summary,
      description: input.description ?? undefined,
      start: { dateTime: input.startISO, timeZone: input.timeZone || 'Europe/Kyiv' },
      end:   { dateTime: input.endISO,   timeZone: input.timeZone || 'Europe/Kyiv' },
    };
    const { data } = await calendar.events.insert({ calendarId: 'primary', requestBody: event });
    return data;
  }
}
