import React from 'react';
import { api } from '../api';

export default function BookButton() {
  const book = async () => {
    const start = new Date();
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2,'0');

    const toISOWithTZ = (d: Date) => {
      const tzOffset = -d.getTimezoneOffset(); // minutes
      const sign = tzOffset >= 0 ? '+' : '-';
      const hh = pad(Math.floor(Math.abs(tzOffset) / 60));
      const mm = pad(Math.abs(tzOffset) % 60);
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${sign}${hh}:${mm}`;
    };

    await api.post('/bookings', {
      summary: 'My Booking',
      startISO: toISOWithTZ(start),
      endISO: toISOWithTZ(end),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Kyiv',
    });
    alert('Booked! Check your Google Calendar.');
  };

  return <button onClick={book}>Забронювати</button>;
}
