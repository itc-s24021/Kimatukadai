import { z } from "zod";

// ====== ユーザー作成スキーマ ======
export const createUserSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください"),
  name: z.string().min(1, "名前は必須です"),
  password: z.string().min(8, "パスワードは8文字以上である必要があります"),
  is_admin: z.boolean().optional().default(false),
});

// ====== ユーザー更新スキーマ ======
export const updateUserSchema = z.object({
  email: z.string().email("有効なメールアドレスを入力してください").optional(),
  name: z.string().min(1, "名前は必須です").optional(),
  password: z.string().min(8, "パスワードは8文字以上である必要があります").optional(),
  is_admin: z.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
