// Sample lists from the design. Replace with API data when the job APIs are connected.
const HOSPITAL = 'MJ Hospitals & Clinics';

export const BRANCHES = [
  'Gurgaon',
  'Hyderabad',
  'Bengaluru',
  'Delhi',
  'Noida',
  'Jaipur',
  'Palwal',
  'Patna',
].map(city => `${HOSPITAL} — ${city}`);

export const DEPARTMENTS = [
  'Cardiology',
  'Anaesthesia',
  'Emergency',
  'General Medicine',
  'Radiology',
  'Paediatrics',
  'Critical Care',
  'Orthopaedics',
  'Dermatology',
  'Pathology',
];

export const PROFESSIONS = ['Doctor', 'Nurse'];

export const QUALIFICATIONS: Record<string, string[]> = {
  Doctor: ['MBBS', 'MD', 'MS', 'DM', 'DNB'],
  Nurse: ['GNM', 'B.Sc Nursing', 'M.Sc Nursing'],
};

export const SPECIALIZATIONS: Record<string, string[]> = {
  Doctor: [
    'Cardiology',
    'Anaesthesiology',
    'General Medicine',
    'Radiology',
    'Paediatrics',
    'Emergency Medicine',
    'Orthopaedics',
  ],
  Nurse: ['ICU', 'Operation Theatre', 'Ward', 'Emergency'],
};

export const EXPERIENCE_RANGES = [
  '0-1 years',
  '1-3 years',
  '3-5 years',
  '5-8 years',
  '8+ years',
];

// Skills added automatically when a specialization is picked.
export const SKILLS_BY_SPECIALIZATION: Record<string, string[]> = {
  Cardiology: ['ECG interpretation', 'ACLS', 'Echocardiography'],
  Anaesthesiology: ['Airway management', 'ACLS'],
  'General Medicine': ['BLS', 'Emergency triage'],
  Radiology: ['CT and MRI reporting'],
  Paediatrics: ['PALS', 'Neonatal care'],
  'Emergency Medicine': ['ACLS', 'Trauma care'],
  Orthopaedics: ['Trauma care', 'Plaster and splinting'],
  ICU: ['Ventilator care', 'BLS'],
  'Operation Theatre': ['Sterile technique', 'Instrument handling'],
  Ward: ['Medication administration', 'BLS'],
  Emergency: ['Emergency triage', 'BLS'],
};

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
