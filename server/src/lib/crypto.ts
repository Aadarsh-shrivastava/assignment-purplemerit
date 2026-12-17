import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>

// Stored as "salt:hash", both hex. scrypt is built in and memory-hard.
export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await scryptAsync(password, salt, 64)
  return `${salt.toString('hex')}:${hash.toString('hex')}`
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false
  const [salt, hash] = stored.split(':')
  const actual = await scryptAsync(password, Buffer.from(salt, 'hex'), 64)
  return timingSafeEqual(actual, Buffer.from(hash, 'hex'))
}

export const newToken = () => randomBytes(32).toString('base64url')
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
export const randomCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')
export const randomId = () => randomBytes(12).toString('base64url')

// Same rule as the client: 8+ characters with a letter, a number and a symbol.
export const isStrongPassword = (p: string) => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p) && /[^a-z\d]/i.test(p)
