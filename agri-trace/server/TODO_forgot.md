# Forgot Password Feature - Progress Tracker

## User Requirement:
- Login page: "Forgot Password?" link.
- Step 1: Enter email → send OTP to user email.
- Step 2: Enter OTP to verify.
- Step 3: New password + confirm → update password.
- Final: "Password changed successfully!" popup.

## Steps:
- [x] **Step 1**: Edit `models/User.js` - Add `tempOtp: String`, `tempOtpExpiry: Date`.
- [x] **Step 2**: Edit `utils/email.js` - Add `sendForgotOtpEmail(email, otp)` function.
- [x] **Step 3**: Edit `routes/auth.js` - Add routes:\n  - POST `/forgot/send-otp` (email → OTP to tempOtp, send email)\n  - POST `/forgot/verify-otp` (otp → {valid: true})\n  - POST `/forgot/reset-password` (newPass → update password, clear tempOtp)
- [x] **Step 4**: Edit `client/src/pages/Login.js` - Add ForgotPassword modal (steps, axios calls).
- [x] **Step 5**: Test flow end-to-end, mark [x].

**Notes**: OTP 6-digit, 10min expiry. Use bcrypt.hash new pass. Success alert.

**Status**: Ready to implement.

