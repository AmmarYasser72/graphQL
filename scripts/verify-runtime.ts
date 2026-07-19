import dotenv from 'dotenv';
import mongoose from 'mongoose';

interface RuntimeCheck {
  name: string;
  passed: boolean;
  [key: string]: unknown;
}

interface JsonResponse {
  status: number;
  body: unknown;
}

interface CleanupResult {
  skipped?: boolean;
  dbName?: string;
  deletedCount: number;
}

const nodeEnvironment = process.env.NODE_ENV ?? 'development';

for (const envFile of [`.env.${nodeEnvironment}`, '.env']) {
  dotenv.config({
    path: envFile,
    override: false
  });
}

const port = process.env.PORT ?? '3000';
const graphqlPath = process.env.GRAPHQL_PATH ?? '/graphql';
const baseUrl = process.env.API_BASE_URL ?? `http://127.0.0.1:${port}`;
const testEmail = `codex.verify.${Date.now()}@example.com`;
const checks: RuntimeCheck[] = [];

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : undefined;

const getPath = (value: unknown, path: string[]): unknown =>
  path.reduce<unknown>((currentValue, key) => asRecord(currentValue)?.[key], value);

const getString = (value: unknown, path: string[]): string | undefined => {
  const resolvedValue = getPath(value, path);

  return typeof resolvedValue === 'string' ? resolvedValue : undefined;
};

const getNumber = (value: unknown, path: string[]): number | undefined => {
  const resolvedValue = getPath(value, path);

  return typeof resolvedValue === 'number' ? resolvedValue : undefined;
};

const getArray = (value: unknown, path: string[]): unknown[] | undefined => {
  const resolvedValue = getPath(value, path);

  return Array.isArray(resolvedValue) ? resolvedValue : undefined;
};

const recordCheck = (
  name: string,
  passed: boolean,
  details: Record<string, unknown> = {}
): void => {
  checks.push({
    name,
    passed,
    ...details
  });
};

const requestJson = async (path: string, options: RequestInit = {}): Promise<JsonResponse> => {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();

  return {
    status: response.status,
    body: text ? (JSON.parse(text) as unknown) : null
  };
};

const graphql = (query: string, variables?: Record<string, unknown>): Promise<JsonResponse> =>
  requestJson(graphqlPath, {
    method: 'POST',
    headers: {
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      query,
      variables
    })
  });

const registerMutation = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      token
      user {
        id
        userName
        email
        createdAt
        updatedAt
      }
    }
  }
`;

const cleanupTestUser = async (): Promise<CleanupResult> => {
  if (!process.env.MONGO_URI) {
    return {
      skipped: true,
      deletedCount: 0
    };
  }

  await mongoose.connect(process.env.MONGO_URI);

  const database = mongoose.connection.db;

  if (!database) {
    throw new Error('MongoDB connection did not expose a database handle.');
  }

  const deleteResult = await database.collection('users').deleteMany({
    email: testEmail
  });
  const { databaseName } = database;

  await mongoose.disconnect();

  return {
    dbName: databaseName,
    deletedCount: deleteResult.deletedCount
  };
};

const runChecks = async (): Promise<void> => {
  const health = await requestJson('/health');
  recordCheck('REST health endpoint', health.status === 200 && getPath(health.body, ['success']) === true, {
    status: health.status
  });

  const graphqlHealth = await graphql('query { health }');
  recordCheck('GraphQL health query', getString(graphqlHealth.body, ['data', 'health']) === 'GraphQL API is running');

  const registrationInput = {
    userName: 'Codex Verify',
    email: testEmail,
    password: 'Password123!'
  };

  const register = await graphql(registerMutation, {
    input: registrationInput
  });
  recordCheck(
    'Register mutation',
    Boolean(getString(register.body, ['data', 'register', 'token'])) &&
      getString(register.body, ['data', 'register', 'user', 'email']) === testEmail,
    {
      tokenReceived: Boolean(getString(register.body, ['data', 'register', 'token']))
    }
  );

  const duplicateRegister = await graphql(registerMutation, {
    input: registrationInput
  });
  const duplicateError = getArray(duplicateRegister.body, ['errors'])?.[0];
  const duplicateCode = getString(duplicateError, ['extensions', 'code']);

  recordCheck(
    'Duplicate email validation',
    duplicateCode === 'EMAIL_ALREADY_EXISTS' &&
      getNumber(duplicateError, ['extensions', 'statusCode']) === 409,
    {
      code: duplicateCode
    }
  );

  const invalidRegister = await graphql(registerMutation, {
    input: {
      userName: 'C',
      email: `invalid.${testEmail}`,
      password: 'short'
    }
  });
  const validationError = getArray(invalidRegister.body, ['errors'])?.[0];
  const validationCode = getString(validationError, ['extensions', 'code']);

  recordCheck(
    'Register input validation',
    validationCode === 'VALIDATION_ERROR' &&
      getNumber(validationError, ['extensions', 'statusCode']) === 400,
    {
      code: validationCode
    }
  );

  const users = await graphql('query { users { id userName email createdAt updatedAt } }');
  const userList = getArray(users.body, ['data', 'users']) ?? [];
  const testUserWasReturned = userList.some((user) => getString(user, ['email']) === testEmail);

  recordCheck('Users query', testUserWasReturned, {
    returnedCount: userList.length
  });

  const posts = await graphql('query { posts { id title content createdAt updatedAt } }');
  const postList = getArray(posts.body, ['data', 'posts']);

  recordCheck('Posts query', Boolean(postList), {
    returnedCount: postList?.length ?? 0
  });

  const notFound = await requestJson('/not-a-real-route');
  recordCheck('Not found middleware', notFound.status === 404 && getString(notFound.body, ['code']) === 'NOT_FOUND', {
    status: notFound.status
  });

  const socketHandshake = await fetch(`${baseUrl}/socket.io/?EIO=4&transport=polling`);
  const socketText = await socketHandshake.text();
  recordCheck('Socket.IO polling handshake', socketHandshake.status === 200 && socketText.startsWith('0'), {
    status: socketHandshake.status
  });
};

const main = async (): Promise<void> => {
  try {
    await runChecks();
  } finally {
    const cleanup = await cleanupTestUser();
    recordCheck('Cleanup temporary user', cleanup.skipped === true || cleanup.deletedCount === 1, {
      ...cleanup
    });
  }

  const failedChecks = checks.filter((check) => !check.passed);

  console.log(JSON.stringify({ baseUrl, checks }, null, 2));

  if (failedChecks.length > 0) {
    process.exitCode = 1;
  }
};

void main();
