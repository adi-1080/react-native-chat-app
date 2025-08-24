import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signJWT } from "../utils/auth.js";

export const register = async (req, res, next) => {
    try{
        const { username, email, password } = req.body;

        if (!username || !email || !password) return res.status(400).json({ error: "Missing fields" });

        const existing = await User.findOne({ $or: [{ username }, { email }] });

        if (existing) return res.status(409).json({ error: "Username or email already exists" });

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({ username, email, passwordHash });

        const token = signJWT({ id: user._id, username: user.username });

        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    }catch(e){
        next(e);
    }
}

export const login = async (req, res, next) => {
    try {
        const { usernameOrEmail, password } = req.body;

        if (!usernameOrEmail || !password) return res.status(400).json({ error: "Missing fields" });

        const user = await User.findOne({ $or: [{ username: usernameOrEmail }, { email: usernameOrEmail }] });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });
        
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return res.status(401).json({ error: "Invalid credentials" });
        
        const token = signJWT({ id: user._id, username: user.username });

        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    }catch(e){
        next(e);
    }
}