const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  const User = require('./models/User');
  
  const email = process.argv[2];
  const newPassword = process.argv[3] || 'Vaishnavi@123';
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { 
      password: hashedPassword,
      tempOtp: undefined,
      tempOtpExpiry: undefined 
    },
    { new: true }
  );
  
  if (user) {
    console.log('Password reset for:', user.email);
    console.log('New password:', newPassword);
  } else {
    console.log('User not found:', email);
  }
  
  await mongoose.disconnect();
  process.exit(0);
}).catch(err => {
  console.log('Error:', err.message);
  process.exit(1);
});
