// Rules per profession: hours in one shift and hourly rate in rupees.
export const SHIFT_LIMITS: Record<
  string,
  { minHours: number; maxHours: number; minRate: number; maxRate: number }
> = {
  Doctor: { minHours: 4, maxHours: 24, minRate: 500, maxRate: 5000 },
  Nurse: { minHours: 6, maxHours: 24, minRate: 150, maxRate: 1500 },
};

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

// Sample shift in-charge people, until the list comes from the server.
export const SAMPLE_POCS = [
  { value: '1', label: 'Manjeet Kumar', hint: 'Admin · 9800000001' },
  { value: '2', label: 'Rohit Menon', hint: 'HR Manager · 9800000002' },
  { value: '3', label: 'Priya Nair', hint: 'Department Coordinator · 9800000003' },
];

export const FACILITIES = [
  { value: 'food', label: 'Food & Meals' },
  { value: 'transport', label: 'Transportation' },
  { value: 'accom', label: 'Accommodation' },
  { value: 'other', label: 'Others' },
];

export const MAX_DESCRIPTION = 2000;

// Share of professional charges, and tax on that fee.
export const CONVENIENCE_FEE = 0.1;
export const FEE_TAX = 0.18;
