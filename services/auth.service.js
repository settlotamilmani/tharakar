const Admin = require('../models/admin.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async ({ mobileNumber, password }) => {
 

  const user = await Admin.findOne({ mobileNumber });
  
  if (!user) {
    throw new Error('Invalid credentials');
  }
  console.log('User found:', user);
  console.log('Provided password:', password);

  const isValid = await bcrypt.compare(password, user.password);
  console.log("isValid ==> ", isValid);

  if (!isValid) {
  console.log("!isValid ==> ", !isValid);
    throw new Error('Invalid credentials');
  }

  const token = jwt.sign(
    { id: user._id},
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
  
  console.log("token ==> ", token);
  return {
    accessToken: token,
    message: 'Login successful'
  };
};