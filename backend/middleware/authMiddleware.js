const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userModel = require('../models/userModel');

/**
 * Verifies the Bearer JWT and derives req.user strictly from the token payload.
 * Never trusts user IDs supplied in request body, query, or params.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await userModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or session expired.',
      });
    }

    req.user = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
}

module.exports = { authenticate };
