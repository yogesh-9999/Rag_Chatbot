import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../model/user.model.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/authToken.js";

export const signup = async (req, res) => {
  try {
    const {
      username,
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
      jobRole,
    } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      firstName,
      lastName,
      email,
      phoneNumber,
      password: hashedPassword,
      jobRole,
    });

    return res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    return res.status(500).json(error.message);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user)
      return res.status(404).json({
        message: "User not found",
      });

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
    });

    return res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return res.status(500).json(error.message);
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const refreshToken =
      req.cookies.refreshToken ||
      req.body.refreshToken;

    if (!refreshToken)
      return res.status(401).json({
        message: "Refresh token missing",
      });

    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decoded.id);

    if (
      !user ||
      user.refreshToken !== refreshToken
    ) {
      return res.status(403).json({
        message: "Invalid refresh token",
      });
    }

    const accessToken =
      generateAccessToken(user);

    return res.json({
      accessToken,
    });
  } catch (error) {
    return res.status(401).json({
      message: "Token expired",
    });
  }
};

export const logout = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    user.refreshToken = null;

    await user.save();

    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return res.json({
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json(error.message);
  }
};