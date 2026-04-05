
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";

const router = express.Router();

router.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, password: hash }
  });

  res.json(user);
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) return res.status(401).json({ message: "Invalid" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Invalid" });

  const access = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: "15m" });
  const refresh = jwt.sign({ id: user.id }, process.env.REFRESH_SECRET!, { expiresIn: "7d" });

  res.json({ access, refresh });
});

router.post("/refresh", (req, res) => {
  const { token } = req.body;
  try {
    const data: any = jwt.verify(token, process.env.REFRESH_SECRET!);
    const access = jwt.sign({ id: data.id }, process.env.JWT_SECRET!, { expiresIn: "15m" });
    res.json({ access });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

router.post("/logout", (req, res) => {
  res.json({ message: "Logged out" });
});

export default router;
