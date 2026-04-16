import type { CreateUserInput, UpdateUserInput } from "./schemas";
export declare function getAllUsers(): Promise<{
    email: string;
    name: string;
    is_admin: boolean;
    id: string;
    created_at: Date;
    updated_at: Date;
}[]>;
export declare function getUserById(id: string): Promise<{
    email: string;
    name: string;
    is_admin: boolean;
    id: string;
    created_at: Date;
    updated_at: Date;
} | null>;
export declare function createUser(body: CreateUserInput): Promise<{
    email: string;
    name: string;
    is_admin: boolean;
    id: string;
    created_at: Date;
    updated_at: Date;
}>;
export declare function updateUser(id: string, body: UpdateUserInput): Promise<{
    email: string;
    name: string;
    is_admin: boolean;
    id: string;
    created_at: Date;
    updated_at: Date;
}>;
export declare function deleteUser(id: string): Promise<void>;
//# sourceMappingURL=handlers.d.ts.map