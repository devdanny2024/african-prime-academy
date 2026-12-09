import crypto from 'node:crypto'

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16)
  const key = crypto.scryptSync(pw, salt, 64)
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`
}

export function checkPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, keyHex] = stored.split('$')
  if (alg !== 'scrypt') return false
  const key = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), 64)
  const want = Buffer.from(keyHex, 'hex')
  return key.length === want.length && crypto.timingSafeEqual(key, want)
}
