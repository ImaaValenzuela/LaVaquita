export enum Role {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export enum Category {
  FOOD = 'Comida',
  TRANSPORT = 'Transporte',
  UTILITIES = 'Servicios',
  ENTERTAINMENT = 'Entretenimiento',
  SHOPPING = 'Compras',
  HEALTH = 'Salud',
  HOUSING = 'Hogar',
  OTHER = 'Otros'
}

export interface User {
  id: string;
  name: string;
  email: string;
  familyId: string | null;
  role: Role | null;
}

export interface Family {
  id: string;
  name: string;
  joinCode: string; // 6 character unique code
  adminId: string;
}

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  date: string; // ISO Date string YYYY-MM-DD
  description: string;
  userId: string; // Who added it
  familyId: string;
  userName?: string; // Hydrated for UI
}

export type ViewState = 'LOGIN' | 'REGISTER' | 'JOIN_CREATE_FAMILY' | 'DASHBOARD';
