import { type PublicUser } from '../interfaces';
import { type UserDocument } from '../../database/models';

export const toPublicUser = (user: UserDocument): PublicUser => ({
  id: user._id.toString(),
  userName: user.userName,
  email: user.email,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString()
});
