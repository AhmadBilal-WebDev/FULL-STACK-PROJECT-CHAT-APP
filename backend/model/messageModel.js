const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  message: {
    type: String,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
});

const Message = mongoose.model("Message", schema);
module.exports = Message;
