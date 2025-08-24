import jwt from "jsonwebtoken";
import createError from "http-errors";
import User from "../models/User.js";

export const signJWT = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const authMiddleware = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw createError(401, "Missing token");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-passwordHash");
    if (!user) throw createError(401, "Invalid token");
    req.user = user;
    next();
  } catch (e) {
    next(createError(401, e.message));
  }
};

export const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error("Missing auth token"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id username");
    if (!user) return next(new Error("Invalid token user"));
    socket.user = { id: user._id.toString(), username: user.username };
    next();
  } catch (e) {
    next(new Error("Auth failed: " + e.message));
  }
};
