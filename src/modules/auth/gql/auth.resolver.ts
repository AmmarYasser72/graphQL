import { UserRepository } from "../../../db";
import { NotFoundException } from "../../../utils";
import { parseGraphqlInput, toUser } from "../../graphql/graphql.utils";
import AuthService from "../auth.service";
import { confirmEmailSchema, loginSchema, registerSchema } from "../auth.validation";
import { type ConfirmEmailDTO, type LoginDTO, type RegisterDTO } from "../dtos";

interface RegisterArgs {
    input: RegisterDTO & {
        userName?: string;
    };
}

interface LoginArgs {
    input: LoginDTO;
}

interface ConfirmEmailArgs {
    input: ConfirmEmailDTO;
}

const userRepository = new UserRepository();

const tokenWithoutPrefix = (accessToken: string): string => accessToken.replace(/^bearer\s+/i, "");

const getRegisteredUser = async (email: string) => {
    const user = await userRepository.findOne({ email, isDeleted: { $ne: true } }, "-password -otp -otpExpiration");
    if (!user) throw new NotFoundException("User not found");

    return user;
};

export const authResolvers = {
    Mutation: {
        register: async (_parent: unknown, { input }: RegisterArgs) => {
            const registerDTO = parseGraphqlInput<RegisterDTO>(registerSchema.body, {
                ...input,
                username: input.username ?? input.userName,
                confirmPassword: input.confirmPassword ?? input.password,
            });

            const accessToken = await AuthService.register(registerDTO);
            const user = await getRegisteredUser(registerDTO.email);

            return {
                accessToken,
                token: tokenWithoutPrefix(accessToken),
                user: toUser(user),
            };
        },
        login: async (_parent: unknown, { input }: LoginArgs) => {
            const loginDTO = parseGraphqlInput<LoginDTO>(loginSchema.body, input);
            const accessToken = await AuthService.login(loginDTO);
            const user = await getRegisteredUser(loginDTO.email);

            return {
                accessToken,
                token: tokenWithoutPrefix(accessToken),
                user: toUser(user),
            };
        },
        confirmEmail: async (_parent: unknown, { input }: ConfirmEmailArgs) => {
            const confirmEmailDTO = parseGraphqlInput<ConfirmEmailDTO>(confirmEmailSchema.body, input);
            await AuthService.confirmEmail(confirmEmailDTO);

            return { message: "Email confirmed successfully" };
        },
    },
};
