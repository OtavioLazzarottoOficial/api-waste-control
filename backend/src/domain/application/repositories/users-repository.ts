import { User } from "@/domain/enterprise/entities/user";

export abstract class UsersRepository {
    abstract findByEmail(email: string): Promise<User | null>
    abstract findById(id: string): Promise<User | null>
    abstract findPending(page: number): Promise<User[]>
    abstract findMany(page: number): Promise<User[]>
    abstract countActiveAdmins(): Promise<number>
    abstract create(user: User): Promise<void>
    abstract save(user: User): Promise<void>
}
