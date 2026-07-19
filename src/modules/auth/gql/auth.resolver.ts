import { authService } from '../auth.service';
import { type RegisterInputDto } from '../auth.dto';

interface RegisterArgs {
  input: RegisterInputDto;
}

export const authResolvers = {
  Mutation: {
    register: async (_parent: unknown, { input }: RegisterArgs) => authService.register(input)
  }
};
