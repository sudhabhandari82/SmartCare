export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_PATTERN = /^[+\d\s\-()]{7,20}$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_PATTERN.test(email.trim());
}

export function isValidPhone(phone) {
  return typeof phone === 'string' && PHONE_PATTERN.test(phone.trim());
}

/**
 * Returns a safe, public representation of a User document.
 * Password hashes and internal Mongoose keys are never included.
 */
export function sanitizeUser(user) {
  const safe = {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  if (user.role === 'doctor') {
    safe.approvalStatus = user.approvalStatus;
  }

  return safe;
}
