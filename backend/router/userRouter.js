const express = require("express");
const {
  signUp,
  logIn,
  getAllUsers,
  sendMessage,
  showMessage,
} = require("../controller/userControllers");
const {
  signUpValidation,
  logInValidation,
} = require("../validation/userValidation");
const router = express.Router();

router.post("/signup", signUpValidation, signUp);
router.post("/login", logInValidation, logIn);
router.get("/getAllUsers", getAllUsers);
router.post("/message", sendMessage);
router.get("/showAllMessages/:senderId/:receiverId", showMessage);

module.exports = router;
