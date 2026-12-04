// All times are minutes since local midnight in the selected walking day.
export interface Venue {
  id: string;
  name: string;
  theme: string;
  description: string;
  opensAt: number;
  closesAt: number;
  duration: number;
  available: boolean;
}

export interface Ticket {
  venueId: string;
  start: number;
  end: number;
}

export interface Dataset {
  venues: Venue[];
  travel: Record<string, Record<string, number>>;
  ticket: Ticket;
}

export interface Params {
  start: number;
  budget: number;
  interest: string;
  additionalInterests?: string[];
  ticket: boolean;
}

export interface Stop {
  id: string;
  arrival: number;
  wait: number;
  start: number;
  end: number;
  travel: number;
  isTicket: boolean;
}

export interface HistoryEntry extends Stop {
  actualExit: number;
}

export interface TicketIssue {
  reason: string;
  arrival: number;
  late: number;
}

export interface Result {
  feasible: boolean;
  stops: Stop[]; // Remaining itinerary only. History is immutable and supplied separately.
  count: number; // Additional matching stops in the remaining itinerary.
  end: number;
  spent: number; // Elapsed since original start, including completed visits.
  slack: number; // Original deadline minus end. Can be negative after an actual delay.
  waiting: number; // Total scheduled waiting in the remaining itinerary.
  reasons: Record<string, string>;
  ticketIssue?: TicketIssue;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  dataset: 'base' | 'ticket' | 'boundary';
  params: Params;
  exits: number[]; // Replay first planned visits with these actual exit times.
}
