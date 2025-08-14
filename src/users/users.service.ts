import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
    ) { }

    findByEmail(email: string) {
        return this.usersRepository.findOne({ where: { email } });
    }

    findById(id: number) {
        return this.usersRepository.findOne({ where: { id } });
    }

    create(user: Partial<User>) {
        return this.usersRepository.save(user);
    }
}
