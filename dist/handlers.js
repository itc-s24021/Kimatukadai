import { prisma } from "./prisma";
import bcrypt from "bcrypt";
// ====== ユーザー選択フィールド ======
const userSelectFields = {
    id: true,
    email: true,
    name: true,
    is_admin: true,
    created_at: true,
    updated_at: true,
};
// ====== GET /users - 全ユーザー一覧 ======
export async function getAllUsers() {
    return await prisma.user.findMany({
        where: { is_deleted: false },
        select: userSelectFields,
    });
}
// ====== GET /users/:id - 特定ユーザー取得 ======
export async function getUserById(id) {
    return await prisma.user.findFirst({
        where: { id, is_deleted: false },
        select: userSelectFields,
    });
}
// ====== POST /users - ユーザー作成 ======
export async function createUser(body) {
    // メール重複チェック
    const existing = await prisma.user.findUnique({
        where: { email: body.email },
    });
    if (existing) {
        throw new Error("Email already in use");
    }
    // パスワードハッシュ化
    const hashed = await bcrypt.hash(body.password, 10);
    return await prisma.user.create({
        data: {
            email: body.email,
            name: body.name,
            password: hashed,
            is_admin: body.is_admin,
        },
        select: userSelectFields,
    });
}
// ====== PATCH /users/:id - ユーザー更新 ======
export async function updateUser(id, body) {
    // ユーザー存在確認
    const existing = await prisma.user.findFirst({
        where: { id, is_deleted: false },
    });
    if (!existing) {
        throw new Error("User not found");
    }
    // メール重複チェック（自分以外）
    if (body.email) {
        const emailConflict = await prisma.user.findFirst({
            where: { email: body.email, id: { not: id } },
        });
        if (emailConflict) {
            throw new Error("Email already in use");
        }
    }
    // パスワードハッシュ化
    const updateData = { ...body };
    if (body.password) {
        updateData.password = await bcrypt.hash(body.password, 10);
    }
    return await prisma.user.update({
        where: { id },
        data: updateData,
        select: userSelectFields,
    });
}
// ====== DELETE /users/:id - ユーザー論理削除 ======
export async function deleteUser(id) {
    // ユーザー存在確認
    const existing = await prisma.user.findFirst({
        where: { id, is_deleted: false },
    });
    if (!existing) {
        throw new Error("User not found");
    }
    await prisma.user.update({
        where: { id },
        data: { is_deleted: true },
    });
}
//# sourceMappingURL=handlers.js.map