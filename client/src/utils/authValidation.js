const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d\s\-()]{7,20}$/;

export const DOCTOR_SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'General Medicine',
  'Dentistry',
  'Gynecology',
];

export function evaluatePasswordStrength(password) {
  if (!password) {
    return { score: 0, label: '', level: '' };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', level: 'weak' };
  if (score === 2) return { score: 2, label: 'Fair', level: 'fair' };
  if (score === 3) return { score: 3, label: 'Good', level: 'good' };
  return { score: 4, label: 'Strong', level: 'strong' };
}

export function validateLoginForm(values) {
  const errors = {};

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Please enter your password.';
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

function validateStrongPassword(values, errors) {
  const strength = evaluatePasswordStrength(values.password);

  if (!values.password) {
    errors.password = 'Please create a password.';
  } else if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (strength.score < 3) {
    errors.password =
      'Use uppercase and lowercase letters, a number, and/or a symbol for a stronger password.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
}

export function validatePatientRegistration(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = 'Please select your date of birth.';
  } else {
    const selectedDate = new Date(values.dateOfBirth);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
  }

  if (!values.gender) {
    errors.gender = 'Please select your gender.';
  }

  if (!values.address.trim()) {
    errors.address = 'Please enter your address.';
  } else if (values.address.trim().length < 5) {
    errors.address = 'Please enter a complete address.';
  }

  validateStrongPassword(values, errors);

  return errors;
}

export function validateDoctorRegistration(values) {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter your phone number.';
  } else if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.specialization) {
    errors.specialization = 'Please select your specialization.';
  }

  if (!values.qualification.trim()) {
    errors.qualification = 'Please enter your qualification.';
  }

  if (values.experienceYears === '') {
    errors.experienceYears = 'Please enter your years of experience.';
  } else {
    const years = Number(values.experienceYears);
    if (Number.isNaN(years) || years < 0 || years > 60) {
      errors.experienceYears = 'Enter a valid number of years (0 – 60).';
    }
  }

  validateStrongPassword(values, errors);

  return errors;
}
