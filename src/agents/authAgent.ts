import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface User {
  id: string;
  fullName: string;
  province: string;
  phoneNumber: string;
  passwordHash: string;
  createdAt: string;
  preferredLanguage: 'tl' | 'ceb' | 'ilo' | 'en';
  primaryCrop?: string;
}

const USERS_FILE = path.join(process.cwd(), 'src', 'data', 'users.json');

function readUsers(): User[] {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data).users || [];
  } catch {
    return [];
  }
}

function writeUsers(users: User[]): void {
  fs.writeFileSync(USERS_FILE, JSON.stringify({ users }, null, 2), 'utf-8');
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function registerUser(params: {
  fullName: string;
  province: string;
  phoneNumber: string;
  password: string;
  preferredLanguage?: 'tl' | 'ceb' | 'ilo' | 'en';
  primaryCrop?: string;
}): { success: boolean; user?: Omit<User, 'passwordHash'>; error?: string } {
  const { fullName, province, phoneNumber, password, preferredLanguage, primaryCrop } = params;

  if (!fullName || !province || !phoneNumber || !password) {
    return { success: false, error: 'Lahat ng field ay kailangan (Full name, province, phone, password).' };
  }

  if (password.length < 4) {
    return { success: false, error: 'Ang password ay dapat 4 na karakter o higit pa.' };
  }

  const users = readUsers();

  // Check if phone number already registered
  const existing = users.find(u => u.phoneNumber === phoneNumber);
  if (existing) {
    return { success: false, error: 'May account na sa numerong ito. Mag-login na lang.' };
  }

  const newUser: User = {
    id: `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    fullName,
    province,
    phoneNumber,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    preferredLanguage: preferredLanguage || 'tl',
    primaryCrop: primaryCrop || undefined,
  };

  users.push(newUser);
  writeUsers(users);

  const { passwordHash, ...safeUser } = newUser;
  return { success: true, user: safeUser };
}

export function loginUser(params: {
  phoneNumber: string;
  password: string;
}): { success: boolean; user?: Omit<User, 'passwordHash'>; error?: string } {
  const { phoneNumber, password } = params;

  if (!phoneNumber || !password) {
    return { success: false, error: 'Kailangan ang phone number at password.' };
  }

  const users = readUsers();
  const user = users.find(u => u.phoneNumber === phoneNumber);

  if (!user) {
    return { success: false, error: 'Walang account sa numerong ito. Mag-register muna.' };
  }

  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, error: 'Mali ang password. Pakisubukang muli.' };
  }

  const { passwordHash, ...safeUser } = user;
  return { success: true, user: safeUser };
}

export function getAllUsers(): Omit<User, 'passwordHash'>[] {
  return readUsers().map(({ passwordHash, ...u }) => u);
}
