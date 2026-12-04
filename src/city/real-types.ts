export type RealWindow = [number, number];
export type RealDay = RealWindow[] | null;

export interface RealPoint {
  lat: number;
  lng: number;
  id?: string;
}

export interface RealVenue extends RealPoint {
  id: string;
  name: { ru: string; kk: string; en: string };
  tags: string[];
  address: string;
  access_type: 'walk_in' | 'ticketed_session' | 'exterior_only';
  hours: null | {
    week: RealDay[]; // Monday first. [] is closed; null is unknown.
    lastAdmission?: number | null;
    special?: Record<string, RealDay>;
  };
  typical_visit_minutes: number;
  ticket: {
    kind: 'free' | 'paid' | 'unknown';
    price: string | null;
    url: string | null;
    where: string | null;
  };
  sources: { url: string; confirms: string }[];
  verified_on: string;
  confidence: string;
}

export interface RealInput {
  date: string;
  start: number;
  budget: number;
  tags: string[];
  origin: RealPoint;
  session?: {
    venueId: string;
    start: number;
    end: number;
    date?: string;
  } | null;
}

export interface RealTravel {
  method: 'osm' | 'straight' | 'same';
  meters: number;
  minutes: number;
}

export interface RealStop {
  id: string;
  travel: RealTravel;
  arrival: number;
  wait: number;
  start: number;
  end: number;
  isTicket: boolean;
  window: RealWindow;
}

export interface RealReason {
  code:
    | 'theme'
    | 'unverified'
    | 'closed'
    | 'last-admission'
    | 'not-open'
    | 'closing'
    | 'budget'
    | 'session-required'
    | 'ticket-late'
    | 'ticket-conflict'
    | 'not-selected'
    | 'search-limit';
  arrival?: number;
  end?: number;
  limit?: number;
  minutes?: number;
}

export interface RealPlan {
  feasible: boolean;
  stops: RealStop[];
  end: number;
  spent: number;
  slack: number;
  waiting: number;
  count: number;
  reasons: Record<string, RealReason>;
  strategy: 'exact' | 'bounded';
  ticketIssue?: RealReason;
}
