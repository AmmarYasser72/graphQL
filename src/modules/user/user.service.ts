import { type PublicUser } from '../../common/interfaces';
import { toPublicUser } from '../../common/mappers';
import { userRepository } from '../../database';

class UserService {
  constructor(private readonly users = userRepository) {}

  async findAll(): Promise<PublicUser[]> {
    const users = await this.users.listNewestFirst();

    return users.map(toPublicUser);
  }
}

export const userService = new UserService();
