// OTP Utility - Twilio SMS with console fallback for dev
const sendOTP = async (phone, otp) => {
  // In production, use Twilio
  if (process.env.TWILIO_ACCOUNT_SID && process.env.NODE_ENV === 'production') {
    const twilio = require('twilio');
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    await client.messages.create({
      body: `Your Agrama Panchayathi OTP is: ${otp}. Valid for ${process.env.OTP_EXPIRY_MINUTES || 10} minutes. Do not share.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${phone}`
    });
    return { sent: true, method: 'sms' };
  }
  // Dev fallback: log OTP
  console.log(`\n📱 OTP for ${phone}: ${otp}\n`);
  return { sent: true, method: 'console', otp }; // Return OTP in dev mode
};

module.exports = { sendOTP };
