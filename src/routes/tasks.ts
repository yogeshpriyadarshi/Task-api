
import express from "express";
import { prisma } from "../prisma";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = express.Router();

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res) => {
  const { page = 1, status, search } = req.query as any;

  const tasks = await prisma.task.findMany({
    where: {
      userId: req.user.id,
      ...(status ? { completed: status === "true" } : {}),
      ...(search ? { title: { contains: search } } : {})
    },
    skip: (page - 1) * 10,
    take: 10
  });

  res.json(tasks);
});

router.post("/", async (req: AuthRequest, res) => {
  const task = await prisma.task.create({
    data: {
      title: req.body.title,
      userId: req.user.id
    }
  });
  res.json(task);
});

router.get("/:id", async (req: AuthRequest, res) => {
  const task = await prisma.task.findFirst({
    where: { id: Number(req.params.id), userId: req.user.id }
  });
  if (!task) return res.status(404).json({ message: "Not found" });
  res.json(task);
});

router.patch("/:id", async (req: AuthRequest, res) => {
  const task = await prisma.task.update({
    where: { id: Number(req.params.id) },
    data: req.body
  });
  res.json(task);
});

router.delete("/:id", async (req: AuthRequest, res) => {
  await prisma.task.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: "Deleted" });
});

router.patch("/:id/toggle", async (req: AuthRequest, res) => {
  const task = await prisma.task.findUnique({ where: { id: Number(req.params.id) } });
  const updated = await prisma.task.update({
    where: { id: task!.id },
    data: { completed: !task!.completed }
  });
  res.json(updated);
});

export default router;
