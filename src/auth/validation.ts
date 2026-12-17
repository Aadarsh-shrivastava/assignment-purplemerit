export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// 8+ characters with a letter, a number and a symbol (the server checks the same rule).
export const isStrongPassword = (p: string) => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p) && /[^a-z\d]/i.test(p)
