import dotenv from 'dotenv';
import mongoose from 'mongoose';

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
const checks = [];

const recordCheck = (name, passed, details = {}) => {
  checks.push({
    name,
    passed,
    ...details
  });
};

const requestJson = async (path, options = {}) => {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();

  return {
    status: response.status,
    body: text ? JSON.parse(text) : null,
    raw: text
  };
};

const graphql = (query, variables) =>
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

const cleanupTestUser = async () => {
  if (!process.env.MONGO_URI) {
    return { skipped: true, deletedCount: 0 };
  }

  await mongoose.connect(process.env.MONGO_URI);
  const deleteResult = await mongoose.connection.db.collection('users').deleteMany({
    email: testEmail
  });
  const dbName = mongoose.connection.db.databaseName;
  await mongoose.disconnect();

  return {
    dbName,
    deletedCount: deleteResult.deletedCount
  };
};

try {
  const health = await requestJson('/health');
  recordCheck('REST health endpoint', health.status === 200 && health.body?.success === true, {
    status: health.status
  });

  const graphqlHealth = await graphql('query { health }');
  recordCheck('GraphQL health query', graphqlHealth.body?.data?.health === 'GraphQL API is running');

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
    Boolean(register.body?.data?.register?.token) &&
      register.body?.data?.register?.user?.email === testEmail,
    {
      tokenReceived: Boolean(register.body?.data?.register?.token)
    }
  );

  const duplicateRegister = await graphql(registerMutation, {
    input: registrationInput
  });
  recordCheck(
    'Duplicate email validation',
    duplicateRegister.body?.errors?.[0]?.extensions?.code === 'EMAIL_ALREADY_EXISTS' &&
      duplicateRegister.body?.errors?.[0]?.extensions?.statusCode === 409,
    {
      code: duplicateRegister.body?.errors?.[0]?.extensions?.code
    }
  );

  const invalidRegister = await graphql(registerMutation, {
    input: {
      userName: 'C',
      email: `invalid.${testEmail}`,
      password: 'short'
    }
  });
  recordCheck(
    'Register input validation',
    invalidRegister.body?.errors?.[0]?.extensions?.code === 'VALIDATION_ERROR' &&
      invalidRegister.body?.errors?.[0]?.extensions?.statusCode === 400,
    {
      code: invalidRegister.body?.errors?.[0]?.extensions?.code
    }
  );

  const users = await graphql('query { users { id userName email createdAt updatedAt } }');
  recordCheck(
    'Users query',
    Array.isArray(users.body?.data?.users) &&
      users.body.data.users.some((user) => user.email === testEmail),
    {
      returnedCount: users.body?.data?.users?.length ?? 0
    }
  );

  const posts = await graphql('query { posts { id title content createdAt updatedAt } }');
  recordCheck('Posts query', Array.isArray(posts.body?.data?.posts), {
    returnedCount: posts.body?.data?.posts?.length ?? 0
  });

  const notFound = await requestJson('/not-a-real-route');
  recordCheck('Not found middleware', notFound.status === 404 && notFound.body?.code === 'NOT_FOUND', {
    status: notFound.status
  });

  const socketHandshake = await fetch(`${baseUrl}/socket.io/?EIO=4&transport=polling`);
  const socketText = await socketHandshake.text();
  recordCheck('Socket.IO polling handshake', socketHandshake.status === 200 && socketText.startsWith('0'), {
    status: socketHandshake.status
  });
} finally {
  const cleanup = await cleanupTestUser();
  recordCheck('Cleanup temporary user', cleanup.skipped === true || cleanup.deletedCount === 1, cleanup);
}

const failedChecks = checks.filter((check) => !check.passed);

console.log(JSON.stringify({ baseUrl, checks }, null, 2));

if (failedChecks.length > 0) {
  process.exitCode = 1;
}
