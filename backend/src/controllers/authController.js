import { User } from '../models/index.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../config/jwt.js';
import { generatePasswordResetToken, addMinutes } from '../utils/helpers.js';
import { sendPasswordReset } from '../services/emailService.js';

export const register = async (req, res) => {
  try {
    const { email, password, fullName, phone, profilePicture } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      fullName,
      phone,
      profilePicture,
    });

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await user.update({ refreshToken });

    res.status(201).json({
      message: 'Registration successful',
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(401).json({ message: 'Account is disabled' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await user.update({ refreshToken });

    res.json({
      message: 'Login successful',
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findByPk(decoded.userId);

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = generateAccessToken(user.id);
    const newRefreshToken = generateRefreshToken(user.id);

    await user.update({ refreshToken: newRefreshToken });

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

export const logout = async (req, res) => {
  try {
    await req.user.update({ refreshToken: null });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Logout failed' });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json({ message: 'If the email exists, a reset link will be sent' });
    }

    const resetToken = generatePasswordResetToken();
    const resetExpires = addMinutes(new Date(), 60);

    await user.update({
      passwordResetToken: resetToken,
      passwordResetExpires: resetExpires,
    });

    await sendPasswordReset(user, resetToken);

    res.json({ message: 'If the email exists, a reset link will be sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Failed to process request' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      where: { passwordResetToken: token },
    });

    if (!user || new Date() > new Date(user.passwordResetExpires)) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    await user.update({
      password,
      passwordResetToken: null,
      passwordResetExpires: null,
    });

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Failed to reset password' });
  }
};

export const getProfile = async (req, res) => {
  res.json({ user: req.user });
};

export const updateProfile = async (req, res) => {
  try {
    const { fullName, phone, profilePicture, preferredCity } = req.body;

    await req.user.update({
      fullName: fullName || req.user.fullName,
      phone: phone !== undefined ? phone : req.user.phone,
      profilePicture: profilePicture !== undefined ? profilePicture : req.user.profilePicture,
      preferredCity: preferredCity !== undefined ? preferredCity : req.user.preferredCity,
    });

    res.json({ message: 'Profile updated', user: req.user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const isPasswordValid = await req.user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    await req.user.update({ password: newPassword });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ message: 'Failed to update password' });
  }
};

export const updateNotificationPreferences = async (req, res) => {
  try {
    const { emailNotifications, smsNotifications, whatsappNotifications, pushNotifications } = req.body;

    await req.user.update({
      emailNotifications: emailNotifications !== undefined ? emailNotifications : req.user.emailNotifications,
      smsNotifications: smsNotifications !== undefined ? smsNotifications : req.user.smsNotifications,
      whatsappNotifications: whatsappNotifications !== undefined ? whatsappNotifications : req.user.whatsappNotifications,
      pushNotifications: pushNotifications !== undefined ? pushNotifications : req.user.pushNotifications,
    });

    res.json({ message: 'Notification preferences updated', user: req.user });
  } catch (error) {
    console.error('Update notification preferences error:', error);
    res.status(500).json({ message: 'Failed to update notification preferences' });
  }
};
