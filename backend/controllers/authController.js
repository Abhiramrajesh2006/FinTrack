const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userModel = require('../models/userModel');

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

async function register(req, res, next) {
  try {
    const fullName = req.body.full_name.trim();
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      full_name: fullName,
      email,
      password_hash: passwordHash,
    });

    const token = signToken(user);
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user, token },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;

    const userRow = await userModel.findByEmail(email);
    if (!userRow) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const user = await userModel.findById(userRow.id);
    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: { user, token },
    });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    // Always return 200 to prevent account enumeration
    return res.status(200).json({
      success: true,
      message: 'If an account exists for that email, reset instructions have been issued.',
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const current = await userModel.findById(req.user.id);
    const updated = await userModel.updatePreferences(req.user.id, {
      full_name: req.body.full_name?.trim() || current.full_name,
      currency_preference: req.body.currency_preference || current.currency_preference,
      theme_preference: req.body.theme_preference || current.theme_preference,
    });
    return res.status(200).json({
      success: true,
      message: 'Preferences updated.',
      data: { user: updated },
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userRow = await userModel.findByIdWithPassword(req.user.id);
    const valid = await bcrypt.compare(currentPassword, userRow.password_hash);
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    const nextHash = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(req.user.id, nextHash);

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  forgotPassword,
  getMe,
  updateProfile,
  changePassword,
};
