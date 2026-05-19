/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getAccessToken } from "../lib/firebase";

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  location?: string;
}

export const fetchCalendarEvents = async (timeMin?: string, timeMax?: string): Promise<GoogleCalendarEvent[]> => {
  const token = await getAccessToken();
  if (!token) throw new Error("No access token");

  const queryParams = new URLSearchParams({
    singleEvents: "true",
    orderBy: "startTime",
  });

  if (timeMin) queryParams.append("timeMin", timeMin);
  if (timeMax) queryParams.append("timeMax", timeMax);

  const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${queryParams.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "Failed to fetch calendar events");
  }

  const data = await response.json();
  return data.items || [];
};
