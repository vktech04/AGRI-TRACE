// Nodemailer transporter setup
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || 'default@gmail.com',
    pass: process.env.EMAIL_PASS || 'default'
  },
  tls: {
    rejectUnauthorized: false
  }
});

console.log('Email transporter configured:', process.env.EMAIL_USER ? 'Yes' : 'No - using default');

const sendRegistrationEmail = async (email, name) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Welcome to AgriTrace!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">🎉 Welcome to AgriTrace, ${name}!</h2>
        <p>You have successfully registered to <strong>AgriTrace</strong>.</p>
        <p>Your account is ready for blockchain-powered supply chain tracking.</p>
        <ul>
          <li>✅ Secure registration complete</li>
          <li>🔒 Password hashed & protected</li>
          <li>📦 Ready to create/track batches</li>
        </ul>
        <p style="color: #059669; font-weight: bold;">Start building transparency in agriculture!</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px;">AgriTrace Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Registration email sent to ${email}`);
  } catch (err) {
    console.error('Email send error:', err);
  }
};

const sendOrderReceivedEmail = async (emails, batch) => {
  const subject = `Batch ${batch.qrId} - Order Received & Graded`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #10b981;">📦 Order Received - ${batch.qrId}</h2>
      <p>Your batch has been received and graded: <strong>${batch.grade}</strong></p>
      <p>Product: ${batch.productName} | Quantity: ${batch.quantity}</p>
      <p>Status: Graded | Track: <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/track/${batch.qrId}">View Trace</a></p>
      <hr style="border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280;">AgriTrace Team</p>
    </div>
  `;
  for (const recipientEmail of emails) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipientEmail,
      subject,
      html
    };
    try {
      await transporter.sendMail(mailOptions);
      console.log(`Order received email sent to ${recipientEmail} for batch ${batch.qrId}`);
    } catch (err) {
      console.error(`Failed to send order received email to ${recipientEmail}:`, err);
    }
  }
};

const sendDeliveryNotification = async (emails, batch) => {
  const subject = `Batch ${batch.qrId} Delivered Successfully`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #059669;">✅ Batch Delivered - ${batch.qrId}</h2>
      <p>Your batch has been successfully delivered to the consumer.</p>
      <p>Product: ${batch.productName} | Final Status: Delivered</p>
      <p>Complete blockchain traceability available.</p>
      <p>Track: <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/track/${batch.qrId}">View Full Trace</a></p>
      <hr style="border: none; border-top: 1px solid #e5e7eb;">
      <p style="color: #6b7280;">AgriTrace Team</p>
    </div>
  `;
  for (const recipientEmail of emails) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: recipientEmail,
      subject,
      html
    };
    try {
      await transporter.sendMail(mailOptions);
      console.log(`Delivery notification sent to ${recipientEmail} for batch ${batch.qrId}`);
    } catch (err) {
      console.error(`Failed to send delivery notification to ${recipientEmail}:`, err);
    }
  }
};

const sendForgotOtpEmail = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'AgriTrace Password Reset OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px;">
        <h2 style="text-align: center; margin-bottom: 20px;">🔐 Password Reset</h2>
        <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 10px; backdrop-filter: blur(10px);">
          <p style="font-size: 24px; font-weight: bold; letter-spacing: 5px; text-align: center; margin: 20px 0; background: rgba(255,255,255,0.2); padding: 20px; border-radius: 10px;">
            ${otp}
          </p>
          <p>This OTP is valid for 10 minutes. Enter it to reset your password.</p>
          <p style="font-size: 12px; opacity: 0.8;">If you didn't request this, ignore this email.</p>
        </div>
        <p style="text-align: center; margin-top: 30px; opacity: 0.9;">AgriTrace Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Forgot password OTP sent to ${email}`);
  } catch (err) {
    console.error('Forgot OTP email error:', err);
  }
};

const sendPasswordResetEmail = async (email, resetToken) => {
  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'AgriTrace Password Reset Link',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border-radius: 15px;">
        <h2 style="text-align: center; margin-bottom: 20px;">🔑 Password Reset Link</h2>
        <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 10px; backdrop-filter: blur(10px);">
          <p style="margin: 20px 0;">Click the button below to reset your password:</p>
          <a href="${resetLink}" style="display: inline-block; background: white; color: #059669; padding: 15px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 10px 0;">Reset Password</a>
          <p style="font-size: 12px; opacity: 0.8; margin-top: 20px;">This link is valid for 30 minutes. If you didn't request this, ignore this email.</p>
        </div>
        <p style="text-align: center; margin-top: 30px; opacity: 0.9;">AgriTrace Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${email}`);
  } catch (err) {
    console.error('Password reset email error:', err);
  }
};

const sendDeliveryOtpEmail = async (email, qrId, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Batch ${qrId} Handover OTP`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px;">
        <h2 style="text-align: center; margin-bottom: 20px;">📦 Delivery OTP</h2>
        <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 10px; backdrop-filter: blur(10px);">
          <p>Your order is ready for pickup. Share this OTP with the delivery person:</p>
          <p style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; margin: 20px 0; background: rgba(255,255,255,0.2); padding: 20px; border-radius: 10px;">
            ${otp}
          </p>
          <p style="font-size: 12px; opacity: 0.8;">This OTP is valid for 10 minutes.</p>
        </div>
        <p style="text-align: center; margin-top: 30px; opacity: 0.9;">AgriTrace Team</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Delivery OTP sent to ${email}`);
  } catch (err) {
    console.error('Delivery OTP email error:', err);
  }
};

module.exports = { transporter, sendRegistrationEmail, sendOrderReceivedEmail, sendDeliveryNotification, sendForgotOtpEmail, sendPasswordResetEmail, sendDeliveryOtpEmail };

