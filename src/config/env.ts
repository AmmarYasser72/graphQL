import dotenv from 'dotenv';
import { z } from 'zod';

const nodeEnvironment = process.env.NODE_ENV ?? 'development';

for (const envFile of [`.env.${nodeEnvironment}`, '.env']) {
  dotenv.config({
    path: envFile,
    override: false
  });
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  CLIENT_ORIGIN: z.string().min(1, 'CLIENT_ORIGIN is required'),
  GRAPHQL_PATH: z.string().min(1).default('/graphql'),
  JWT_ACCESS_SECRET: z.string().min(1, 'JWT_ACCESS_SECRET is required')
});

const parsedEnvironment = envSchema.safeParse(process.env);

const formatEnvironmentIssues = (issues: z.ZodIssue[]): string =>
  issues
    .map((issue) => {
      const fieldName = issue.path.join('.') || 'environment';

      return `${fieldName}: ${issue.message}`;
    })
    .join('; ');

if (!parsedEnvironment.success) {
  throw new Error(`Environment validation failed: ${formatEnvironmentIssues(parsedEnvironment.error.issues)}`);
}

export const env = Object.freeze({
  nodeEnv: parsedEnvironment.data.NODE_ENV,
  port: parsedEnvironment.data.PORT,
  mongoUri: parsedEnvironment.data.MONGO_URI,
  clientOrigin: parsedEnvironment.data.CLIENT_ORIGIN,
  graphqlPath: parsedEnvironment.data.GRAPHQL_PATH,
  jwtAccessSecret: parsedEnvironment.data.JWT_ACCESS_SECRET,
  isProduction: parsedEnvironment.data.NODE_ENV === 'production'
});
