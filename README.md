# GraphQL Backend

Express, Apollo GraphQL, MongoDB, JWT, and Socket.IO backend for the assignment.

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create `.env.development` from `.env.example` and update the values for your machine:

   ```env
   NODE_ENV=development
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/graphql
   CLIENT_ORIGIN=http://localhost:5173
   GRAPHQL_PATH=/graphql
   JWT_ACCESS_SECRET=replace-with-a-long-random-secret
   ```

3. Start MongoDB, then run the API:

   ```powershell
   npm run dev
   ```

## Scripts

```powershell
npm run lint
npm run typecheck
npm run build
npm start
npm run verify:runtime
```

`npm run verify:runtime` expects the server to already be running. It checks REST health, GraphQL health, registration, duplicate-email handling, input validation, users, posts, 404 handling, Socket.IO handshake, and removes its temporary test user.

All source, configuration, and local utility scripts in this project are written in TypeScript.

## Manual Checks

REST health:

```http
GET http://127.0.0.1:3000/health
```

GraphQL endpoint:

```http
POST http://127.0.0.1:3000/graphql
```

GraphQL health:

```graphql
query {
  health
}
```

Register:

```graphql
mutation {
  register(input: {
    userName: "Test User"
    email: "test@example.com"
    password: "Password123!"
  }) {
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
```

Users:

```graphql
query {
  users {
    id
    userName
    email
    createdAt
    updatedAt
  }
}
```

Posts:

```graphql
query {
  posts {
    id
    title
    content
    createdAt
    updatedAt
  }
}
```
