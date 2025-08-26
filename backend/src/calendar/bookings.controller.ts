import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private calendar: CalendarService) {}

  @Post()
  async create(@Req() req: any, @Body() body: {
    summary: string;
    description?: string;
    startISO: string;
    endISO: string;
    timeZone?: string;
  }) {
    const event = await this.calendar.createUserEvent(req.user.id, body);
    return { ok: true, eventId: event.id, htmlLink: event.htmlLink };
  }
}
