import { Module } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { UsersModule } from '../users/users.module';
import { BookingsController } from './bookings.controller';

@Module({
  imports: [UsersModule],
  providers: [CalendarService],
  controllers: [BookingsController],
})
export class CalendarModule {}
