
const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const User = require('../models/user'); // Fixed: was 'user', should be 'User' and match model name
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken'); // Missing import
const { upsertStreamUser } = require('../config/stream_connection'); // Fixed: was 'strem_connection', should be 'stream_connection'";

async function signup(req, res) {
  const { email, password, fullname } = req.body; // Changed from fullName to fullname to match schema

  try {
    if (!email || !password || !fullname) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists, please use a diffrent one" });
    }

    const idx = Math.floor(Math.random() * 100) + 1; // generate a num between 1-100
    const randomAvatar = `https://avatar.iran.liara.run/public/${idx}.png`;

    const newUser = await User.create({
      email,
      fullname, // Changed from fullName to fullname
      password,
      profilePicture: randomAvatar, // Changed from profilePic to profilePicture
    });

    try {
      await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullname, // Changed from fullName to fullname
        image: newUser.profilePicture || "", // Changed from profilePic to profilePicture
      });
      console.log(`Stream user created for ${newUser.fullname}`);
    } catch (error) {
      console.log("Error creating Stream user:", error);
    }

    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
    });

    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true, // prevent XSS attacks,
      sameSite: "strict", // prevent CSRF attacks
      secure: process.env.NODE_ENV === "production",
    });

    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    console.log("Error in signup controller", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(
        { message: "All fields are required" }
      );
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isPasswordCorrect = await bcrypt.compare(password, user.password); // Fixed: use bcrypt.compare instead of user.matchPassword
    if (!isPasswordCorrect) return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
    });

    res.cookie("jwt", token, {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true, // prevent XSS attacks,
      sameSite: "strict", // prevent CSRF attacks
      secure: process.env.NODE_ENV === "production",
    });

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

const Logout = async(req, res) => {
  // Handle user logout
  res.clearCookie("jwt");
  res.status(200).json({ message: "Logged out successfully" });
};

async function onboard(req, res) {
  try {
    const userId = req.user._id;

    const { fullname, bio, nativeLanguage, learning, location } = req.body; // Fixed field names to match schema

    if (!fullname || !bio || !nativeLanguage || !learning || !location) {
      return res.status(400).json({
        message: "All fields are required",
        missingFields: [
          !fullname && "fullname",
          !bio && "bio", 
          !nativeLanguage && "nativeLanguage",
          !learning && "learning", // Changed from learningLanguage to learning
          !location && "location",
        ].filter(Boolean),
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        fullname,
        bio,
        nativeLanguage,
        learning,
        location,
        isOnboard: true, // Fixed: was isOnboarded, should be isOnboard to match schema
      },
      { new: true }
    );

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullname, // Fixed: was fullName, should be fullname
        image: updatedUser.profilePicture || "", // Fixed: was profilePic, should be profilePicture
      });
      console.log(`Stream user updated after onboarding for ${updatedUser.fullname}`);
    } catch (streamError) {
      console.log("Error updating Stream user during onboarding:", streamError.message);
    }

    res.status(200).json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Onboarding error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

module.exports = {
  signup,
  login,
  Logout,
  onboard
};
