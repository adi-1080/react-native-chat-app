import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signJWT } from "../utils/auth.js";
import { register, login } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

export default router;
