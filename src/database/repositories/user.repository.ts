import { UserModel, type UserDocument } from '../models';

export interface NewUserRecord {
  userName: string;
  email: string;
  password: string;
}

class UserRepository {
  createUser(input: NewUserRecord): Promise<UserDocument> {
    return UserModel.create(input);
  }

  findByEmail(email: string, includePassword = false): Promise<UserDocument | null> {
    const userQuery = UserModel.findOne({
      email: email.toLowerCase()
    });

    if (includePassword) {
      userQuery.select('+password');
    }

    return userQuery.exec();
  }

  listNewestFirst(): Promise<UserDocument[]> {
    return UserModel.find().sort({ createdAt: -1 }).exec();
  }
}

export const userRepository = new UserRepository();
