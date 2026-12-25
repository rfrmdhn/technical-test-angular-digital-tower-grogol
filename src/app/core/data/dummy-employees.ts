import {
  Employee,
  EMPLOYEE_GROUPS,
  EMPLOYEE_STATUSES,
  EmployeeStatus,
} from '../models/employee.model';

const FIRST_NAMES: readonly string[] = [
  'Aditya',
  'Budi',
  'Citra',
  'Dewi',
  'Eko',
  'Farah',
  'Gilang',
  'Hana',
  'Indra',
  'Joko',
  'Kartika',
  'Lukman',
  'Maya',
  'Nadia',
  'Oscar',
  'Putri',
  'Rafi',
  'Sari',
  'Taufik',
  'Utami',
  'Vino',
  'Wulan',
  'Yoga',
  'Zahra',
];

const LAST_NAMES: readonly string[] = [
  'Pratama',
  'Santoso',
  'Wijaya',
  'Kusuma',
  'Hidayat',
  'Nugroho',
  'Permata',
  'Saputra',
  'Rahmawati',
  'Setiawan',
  'Lestari',
  'Gunawan',
  'Wibowo',
  'Kurniawan',
  'Handayani',
  'Mahendra',
  'Oktaviani',
  'Siregar',
  'Utomo',
  'Puspita',
];

const EMAIL_DOMAINS: readonly string[] = [
  'dtg.co.id',
  'digitaltowergrogol.id',
  'corp.dtg.co.id',
];

const STATUS_DISTRIBUTION: readonly EmployeeStatus[] = [
  'Active',
  'Active',
  'Active',
  'Active',
  'Active',
  'Probation',
  'Contract',
  'Contract',
  'On Leave',
  'Inactive',
];

const TOTAL_DUMMY_EMPLOYEES = 120;

export function generateDummyEmployees(): Employee[] {
  const employees: Employee[] = [];

  for (let i = 0; i < TOTAL_DUMMY_EMPLOYEES; i++) {
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 7 + Math.floor(i / FIRST_NAMES.length) * 3) % LAST_NAMES.length];
    const suffix = i >= FIRST_NAMES.length ? `${i + 1}` : '';
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${suffix}`;
    const domain = EMAIL_DOMAINS[i % EMAIL_DOMAINS.length];
    const email = `${username}@${domain}`;

    // Deterministic varied birthDate between 1978 and 2001
    const birthYear = 1978 + ((i * 5) % 24);
    const birthMonth = (i * 3) % 12;
    const birthDay = 1 + ((i * 7) % 28);
    const birthHour = 8 + (i % 10);
    const birthMinute = (i * 15) % 60;
    const birthDate = new Date(birthYear, birthMonth, birthDay, birthHour, birthMinute, 0);

    // Realistic Indonesian monthly salaries between Rp 5.500.000,00 and Rp 38.250.000,00
    const baseMillions = 5.5 + ((i * 1.75) % 32.75);
    const basicSalary = Math.round(baseMillions * 4) * 250000;

    const status = STATUS_DISTRIBUTION[i % STATUS_DISTRIBUTION.length] ?? EMPLOYEE_STATUSES[0];
    const group = EMPLOYEE_GROUPS[(i * 3 + Math.floor(i / 10)) % EMPLOYEE_GROUPS.length];

    // Deterministic description datetime (e.g. onboarding/record timestamp in 2023-2025)
    const descYear = 2023 + (i % 3);
    const descMonth = (i * 5) % 12;
    const descDay = 1 + ((i * 11) % 28);
    const descHour = 9 + (i % 8);
    const descMinute = (i * 10) % 60;
    const description = new Date(descYear, descMonth, descDay, descHour, descMinute, 0);

    employees.push({
      id: `EMP-${String(i + 1).padStart(4, '0')}`,
      username,
      firstName,
      lastName,
      email,
      birthDate,
      basicSalary,
      status,
      group,
      description,
    });
  }

  return employees;
}
