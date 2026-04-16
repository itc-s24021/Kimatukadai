import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { prisma } from "./prisma";
import bcrypt from "bcrypt";
const users = new Hono();
// ====== バリデーションスキーマ ======
const createUserSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1),
    password: z.string().min(8),
    is_admin: z.boolean().optional().default(false),
});
const updateUserSchema = z.object({
    email: z.string().email().optional(),
    name: z.string().min(1).optional(),
    password: z.string().min(8).optional(),
    is_admin: z.boolean().optional(),
});
// ====== GET /users ======
// 全ユーザー一覧（論理削除済みを除く）
users.get("/", async (c) => {
    const userList = await prisma.user.findMany({
        where: { is_deleted: false },
        select: {
            id: true,
            email: true,
            name: true,
            is_admin: true,
            created_at: true,
            updated_at: true,
        },
    });
    return c.json(userList);
});
// ====== GET /users/:id ======
users.get("/:id", async (c) => {
    const { id } = c.req.param();
    const user = await prisma.user.findFirst({
        where: { id, is_deleted: false },
        select: {
            id: true,
            email: true,
            name: true,
            is_admin: true,
            created_at: true,
            updated_at: true,
        },
    });
    if (!user) {
        return c.json({ error: "User not found" }, 404);
    }
    return c.json(user);
});
// ====== POST /users ======
users.post("/", zValidator("json", createUserSchema), async (c) => {
    const body = c.req.valid("json");
    // メール重複チェック（論理削除済みも含む）
    const existing = await prisma.user.findUnique({
        where: { email: body.email },
    });
    if (existing) {
        return c.json({ error: "Email already in use" }, 409);
    }
    const hashed = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
        data: {
            email: body.email,
            name: body.name,
            password: hashed,
            is_admin: body.is_admin,
        },
        select: {
            id: true,
            email: true,
            name: true,
            is_admin: true,
            created_at: true,
            updated_at: true,
        },
    });
    return c.json(user, 201);
});
// ====== PATCH /users/:id ======
users.patch("/:id", zValidator("json", updateUserSchema), async (c) => {
    const { id } = c.req.param();
    const body = c.req.valid("json");
    const existing = await prisma.user.findFirst({
        where: { id, is_deleted: false },
    });
    if (!existing) {
        return c.json({ error: "User not found" }, 404);
    }
    // メール重複チェック（自分以外）
    if (body.email) {
        const emailConflict = await prisma.user.findFirst({
            where: { email: body.email, id: { not: id } },
        });
        if (emailConflict) {
            return c.json({ error: "Email already in use" }, 409);
        }
    }
    const updateData = { ...body };
    if (body.password) {
        updateData.password = await bcrypt.hash(body.password, 10);
    }
    const updated = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
            id: true,
            email: true,
            name: true,
            is_admin: true,
            created_at: true,
            updated_at: true,
        },
    });
    return c.json(updated);
});
// ====== DELETE /users/:id ======
// 論理削除
users.delete("/:id", async (c) => {
    const { id } = c.req.param();
    const existing = await prisma.user.findFirst({
        where: { id, is_deleted: false },
    });
    if (!existing) {
        return c.json({ error: "User not found" }, 404);
    }
    await prisma.user.update({
        where: { id },
        data: { is_deleted: true },
    });
    return c.body(null, 204);
});
export default users;
//# sourceMappingURL=users.js.map