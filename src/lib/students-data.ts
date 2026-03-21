export interface Student {
  id: string;
  name: string;
  college: string;
  yearLevel: string;
  email: string;
}

export const MOCK_STUDENTS: Student[] = [
  {
    id: "2021-0001",
    name: "Juan Dela Cruz",
    college: "College of Computer Studies",
    yearLevel: "4th Year",
    email: "juan.delacruz@neu.edu.ph"
  },
  {
    id: "2021-0002",
    name: "Maria Clara",
    college: "College of Arts and Sciences",
    yearLevel: "2nd Year",
    email: "maria.clara@neu.edu.ph"
  },
  {
    id: "2021-0003",
    name: "Jose Rizal",
    college: "College of Engineering",
    yearLevel: "5th Year",
    email: "jose.rizal@neu.edu.ph"
  },
  {
    id: "2021-0004",
    name: "Andres Bonifacio",
    college: "College of Business Administration",
    yearLevel: "3rd Year",
    email: "andres.bonifacio@neu.edu.ph"
  }
];

export function getStudentByTapId(tapId: string): Student | undefined {
  return MOCK_STUDENTS.find(s => s.id === tapId);
}

export function getStudentByEmail(email: string): Student | undefined {
  return MOCK_STUDENTS.find(s => s.email.toLowerCase() === email.toLowerCase());
}
