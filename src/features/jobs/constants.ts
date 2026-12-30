// Highest hourly rate, from the design. The server only gives a minimum.
export const MAX_RATE: Record<string, number> = { Doctor: 5000, Nurse: 1500 };

export const MAX_PROFESSIONALS = 20;
export const MAX_DAYS_AHEAD = 90;

// Monday first. The value is the JavaScript day number (Sunday is 0).
export const WEEKDAYS = [
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
  { label: 'Sun', value: 0 },
];

export const FACILITIES = [
  { value: 'food', label: 'Food & Meals' },
  { value: 'transport', label: 'Transportation' },
  { value: 'accom', label: 'Accommodation' },
  { value: 'other', label: 'Others' },
];

export const MAX_DESCRIPTION = 2000;
// The website allows this many AI descriptions per posting.
export const MAX_AI_USES = 2;
