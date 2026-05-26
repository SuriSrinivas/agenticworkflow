const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const { isMemoryMode } = require('../config/db');
const { signToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');
const { users, publicUser } = require('./memoryStore');

const BCRYPT_COST = 12;

async function register({ name, email, password, role = 'operator' }) {
  const normalizedEmail = email.toLowerCase().trim();
  const hashedPassword = await bcrypt.hash(password, BCRYPT_COST);

  if (isMemoryMode()) {
    const duplicate = [...users.values()].find((user) => user.email === normalizedEmail);
    if (duplicate) {
      throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
    }

    const now = new Date();
    const user = {
      id: crypto.randomUUID(),
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now
    };
    users.set(user.id, user);

    return { user: publicUser(user), token: signToken(user) };
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.', 'EMAIL_IN_USE');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role,
    lastLoginAt: new Date()
  });

  const shapedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };

  return { user: shapedUser, token: signToken(shapedUser) };
}

async function login({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  let user;

  if (isMemoryMode()) {
    user = [...users.values()].find((candidate) => candidate.email === normalizedEmail);
  } else {
    user = await User.findOne({ email: normalizedEmail }).select('+password');
  }

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  user.lastLoginAt = new Date();

  if (isMemoryMode()) {
    user.updatedAt = new Date();
    users.set(user.id, user);
  } else {
    await user.save();
  }

  const shapedUser = publicUser({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  });

  return { user: shapedUser, token: signToken(shapedUser) };
}

async function getMe(userId) {
  if (isMemoryMode()) {
    const user = users.get(userId);
    if (!user) {
      throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');
    }
    return publicUser(user);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

module.exports = { register, login, getMe };
