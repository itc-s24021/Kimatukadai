import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createUserSchema, updateUserSchema } from "./schemas";
import { getAllUsers, getUserById, createUser, updateUser, deleteUser, } from "./handlers";
const users = new Hono();
// ====== GET /users - 全ユーザー一覧 ======
users.get("/", async (c) => {
    try {
        const userList = await getAllUsers();
        return c.json(userList);
    }
    catch (error) {
        return c.json({ error: "Failed to fetch users" }, 500);
    }
});
// ====== GET /users/:id - 特定ユーザー取得 ======
users.get("/:id", async (c) => {
    try {
        const { id } = c.req.param();
        const user = await getUserById(id);
        if (!user) {
            return c.json({ error: "User not found" }, 404);
        }
        return c.json(user);
    }
    catch (error) {
        return c.json({ error: "Failed to fetch user" }, 500);
    }
});
// ====== POST /users - ユーザー作成 ======
users.post("/", zValidator("json", createUserSchema), async (c) => {
    try {
        const body = c.req.valid("json");
        const user = await createUser(body);
        return c.json(user, 201);
    }
    catch (error) {
        if (error.message === "Email already in use") {
            return c.json({ error: "Email already in use" }, 409);
        }
        return c.json({ error: "Failed to create user" }, 500);
    }
});
// ====== PATCH /users/:id - ユーザー更新 ======
users.patch("/:id", zValidator("json", updateUserSchema), async (c) => {
    try {
        const { id } = c.req.param();
        const body = c.req.valid("json");
        const updated = await updateUser(id, body);
        return c.json(updated);
    }
    catch (error) {
        if (error.message === "User not found") {
            return c.json({ error: "User not found" }, 404);
        }
        if (error.message === "Email already in use") {
            return c.json({ error: "Email already in use" }, 409);
        }
        return c.json({ error: "Failed to update user" }, 500);
    }
});
// ====== DELETE /users/:id - ユーザー論理削除 ======
users.delete("/:id", async (c) => {
    try {
        const { id } = c.req.param();
        await deleteUser(id);
        return c.body(null, 204);
    }
    catch (error) {
        if (error.message === "User not found") {
            return c.json({ error: "User not found" }, 404);
        }
        return c.json({ error: "Failed to delete user" }, 500);
    }
});
export default users;
//# sourceMappingURL=routes.js.map