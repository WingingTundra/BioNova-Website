import crypto from 'node:crypto'

export function hashPassword(password: string): string {
 const salt = crypto.randomBytes(16).toString('hex')
 return `scrypt$${salt}$${crypto.scryptSync(password, salt, 64).toString('hex')}`
}
export function verifyPassword(password: string, encoded: string): boolean {
 try {
  if(typeof password!=='string'||password.length>128||typeof encoded!=='string')return false
  let actual: Buffer, expected: Buffer
  if (encoded.startsWith('scrypt$')) {
   const [, salt, digest] = encoded.split('$')
   actual = crypto.scryptSync(password, salt, 64); expected = Buffer.from(digest, 'hex')
  } else { actual = crypto.createHash('sha256').update(password).digest(); expected = Buffer.from(encoded, 'hex') }
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
 } catch { return false }
}
export const digestToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex')
export const demoMode = process.env.DEMO_MODE === 'true' || (process.env.DEMO_MODE !== 'false' && process.env.NODE_ENV !== 'production')
export function safeUser(user: any) { const { passwordHash, ...safe } = user; return safe }
