import crypto from 'crypto';

// Generates a 6-digit numeric OTP as a string, e.g. "004821".

export const generateOtp = () => {
  return crypto
    .randomInt(0, 1_000_000)
    .toString()
    .padStart(6, '0');
};


// Hashes an OTP with SHA-256 before it's stored

export const hashOtp = (otp) => crypto.createHash('sha256').update(otp).digest('hex');

export const otpMatches = (plainOtp, hash) => hashOtp(plainOtp) === hash;

export const getOtpExpiry = () => {
  const minutes = Number(process.env.OTP_EXPIRY_MINUTES) || 10;
  return new Date(Date.now() + minutes * 60 * 1000);
};