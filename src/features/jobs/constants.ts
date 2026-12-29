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
