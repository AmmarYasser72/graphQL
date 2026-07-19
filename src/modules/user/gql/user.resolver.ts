import { userService } from '../user.service';

export const userResolvers = {
  Query: {
    users: async () => userService.findAll()
  },
  Mutation: {}
};
