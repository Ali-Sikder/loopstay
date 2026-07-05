import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
const SALT_ROUNDS = 10;
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function generateAccessCode(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) code += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  return code;
}
export function hashCode(code: string): Promise<string> { return bcrypt.hash(code.trim().toUpperCase(), SALT_ROUNDS); }
export function verifyCode(code: string, hash: string): Promise<boolean> { return bcrypt.compare(code.trim().toUpperCase(), hash); }
export function hashPassword(p: string): Promise<string> { return bcrypt.hash(p, SALT_ROUNDS); }
export function verifyPassword(p: string, hash: string): Promise<boolean> { return bcrypt.compare(p, hash); }
