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
  presentInList: {
    type: Boolean,
    default: false,
  },
});

const Message = mongoose.model("Message", schema);
module.exports = Message;
