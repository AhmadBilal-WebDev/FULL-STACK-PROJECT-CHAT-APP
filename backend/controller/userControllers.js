const Message = require("../model/messageModel");
const userModel = require("../model/userModel");
const bcrypt = require("bcrypt");

const signUp = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;
    const name = await userModel.findOne({ username });
    if (name) {
      return res.status(401).json({
        success: false,
        field: "username",
        message: "Username already exist!",
      });
    }
    const userEmail = await userModel.findOne({ email });
    if (userEmail) {
      return res.status(401).json({
        success: false,
        field: "email",
        message: "User email already exist!",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUserModel = new userModel({
      username,
      email,
      password: hashedPassword,
    });
    const responce = await newUserModel.save();
    res.status(200).json({
      success: true,
      message: "signup successfully!",
      data: responce,
    });
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

const logIn = async (req, res) => {
  try {
    const { username, password } = req.body;
    const name = await userModel.findOne({ username });
    if (!name) {
      res.status(401).json({
        success: false,
        field: "username",
        message: "Username not exist!",
      });
    }
    const comparePassword = await bcrypt.compare(password, name.password);
    if (!comparePassword) {
      return res.status(404).json({
        success: false,
        field: "password",
        message: "Invalid password!",
      });
    }
    const userData = {
      username: name.username,
      email: name.email,
      password: name.password,
      userId: name._id,
      isAvaterImageSet: name.isAvaterImageSet,
      avatarImage: name.avatarImage,
    };
    res.status(200).json({
      success: true,
      message: "User logged successfully!",
      data: userData,
    });
  } catch (error) {
    return res.status(404).json({ success: false, message: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find({});
    res.status(200).json({
      success: true,
      message: "Users fetched successfully!",
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { message, senderId, receiverId } = req.body;
    const userMessage = new Message({
      message,
      senderId,
      receiverId,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    const responce = await userMessage.save();
    res.status(200).json({
      success: true,
      message: "Message send successfully!",
      data: responce,
    });
  } catch (error) {
    return res.status(401).json({ success: false, message: error.message });
  }
};

const showMessage = async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;
    const msg = await Message.find({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: msg });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  signUp,
  logIn,
  getAllUsers,
  sendMessage,
  showMessage,
};
