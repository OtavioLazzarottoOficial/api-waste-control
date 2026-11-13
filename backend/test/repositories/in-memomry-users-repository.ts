import { UsersRepository } from "@/domain/application/repositories/users-repository";
import { User } from "@/domain/enterprise/entities/user";

export class InMemoryUsersRepository implements UsersRepository {
    
    public items: User[] = []
    async findPending(page: number) { return this.items.filter((user) => !user.active).slice((page - 1) * 20, page * 20) }

    async findById(id: string) { return this.items.find((user) => user.id.toString() === id) ?? null }
    async save(user: User) { const index = this.items.findIndex((item) => item.id.equals(user.id)); if (index >= 0) this.items[index] = user }

    async findByEmail(email: string) {
        const user = this.items.find((user) => user.email === email)

        if(!user) {
            return null
        }

        return user
    }
    
    async create(user: User) {
        this.items.push(user)
    }

}
