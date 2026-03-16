export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'teacher' | 'student';
  classId?: ClassInfo;
  starCount: number;
  createdAt: string;
}

export interface ClassInfo {
  _id: string;
  name: string;
  joinCode: string;
  teacherId: string;
  prizeGameEnabled: boolean;
  weekStartDate: string;
}

export interface Star {
  _id: string;
  studentId: { _id: string; name: string } | string;
  teacherId: { _id: string; name: string } | string;
  classId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

export interface Prize {
  _id: string;
  classId: string;
  name: string;
  emoji: string;
  weight: number;
  isActive: boolean;
}

export interface GamePlay {
  _id: string;
  studentId: string;
  classId: string;
  gameType: 'scratch' | 'wheel' | 'cups';
  prizeWon: { name: string; emoji: string };
  weekOf: string;
  createdAt: string;
}

export interface Eligibility {
  eligible: boolean;
  reason?: string;
  starCount: number;
  starsRequired: number;
}
