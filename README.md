# Social Media App Backend

A TypeScript + Express backend for a social media application with authentication, OTP email confirmation, posts, comments, reactions, friend requests, blocking, stories, admin notifications, FCM support, and soft/hard delete cascades.

## Features

- JWT authentication with register, login, and email OTP confirmation.
- Secure password and OTP hashing with `bcrypt`.
- User profiles with bio, profile picture, cover picture, friends, blocking, and FCM tokens.
- Friend request flow: send, accept, reject, remove friend.
- Posts with text, attachments, profile posts, news feed, and admin dashboard.
- Comments with nested replies and reactions.
- Facebook-style reactions: `like`, `love`, `care`, `haha`, `wow`, `sad`, `angry`.
- Stories that expire after 24 hours using MongoDB TTL.
- Admin-created notifications with optional Firebase Cloud Messaging delivery.
- Soft delete and hard delete support with cascade hooks.
- Global error handling, validation, rate limiting, Helmet, CORS, and unified responses.
- Socket.IO bootstrap with token-based socket authentication.

## Tech Stack

| Tool | Purpose |
| --- | --- |
| Node.js + Express | API server |
| TypeScript | Type-safe backend code |
| MongoDB + Mongoose | Database, schemas, hooks, TTL indexes |
| JWT | Authentication |
| bcrypt | Password and OTP hashing |
| Nodemailer | OTP email sending |
| Firebase Admin SDK | FCM push notifications |
| Socket.IO | Realtime connection layer |
| Zod | Request validation |
| Helmet / CORS / Rate Limit | API security and protection |

## Project Structure

```text
src
|-- app.ts                 Express app, middleware, routes
|-- server.ts              Server startup, Socket.IO, shutdown
|-- config                 Environment config
|-- db                     Mongo connection, models, repositories
|-- middlewares            Auth, validation, errors, rate limit
|-- modules
|   |-- auth               Register, OTP confirm, login
|   |-- user               Profile, friends, blocks, FCM tokens
|   |-- post               Posts, feeds, dashboard
|   |-- comment            Comments, replies, reactions
|   |-- story              24-hour stories
|   |-- notification       Admin notifications
|-- services               Email and FCM services
|-- shared                 Interfaces and enums
|-- socket                 Socket.IO setup
|-- utils                  Tokens, hashing, OTP, errors
```

## Setup

Install dependencies:

```bash
npm install
```

Create `.env`:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Example `.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/social-media-app
SALT_ROUNDS=10

EMAIL=your-email@gmail.com
PASSWORD=your-gmail-app-password

USER_ACCESS_JWT_SECRET=your-user-secret
ADMIN_ACCESS_JWT_SECRET=your-admin-secret

FCM_PROJECT_ID=
FCM_CLIENT_EMAIL=
FCM_PRIVATE_KEY=
```


## Run

Development:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Production:

```bash
npm start
```


If your `.env` uses `PORT=3000`, use `http://localhost:3000`.

## Authentication Flow

1. Register:

```http
POST /auth/register
```

```json
{
  "username": "ammar yasser",
  "email": "ammar@example.com",
  "password": "123456",
  "confirmPassword": "123456",
  "age": 22
}
```

2. Confirm OTP from email:

```http
PATCH /auth/confirmEmail
```

```json
{
  "email": "ammar@example.com",
  "otp": "123456"
}
```

3. Login:

```http
POST /auth/login
```

```json
{
  "email": "ammar@example.com",
  "password": "123456"
}
```

Use protected routes with:

```http
Authorization: bearer YOUR_TOKEN
```

In Postman Bearer Token auth, paste only the token part without the word `bearer`.

## API Overview

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register user and send OTP |
| PATCH | `/auth/confirmEmail` | Confirm email OTP |
| POST | `/auth/login` | Login |

### Users

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/user/profile` | User | Get profile |
| PATCH | `/user/profile` | User | Update profile |
| DELETE | `/user/profile` | User | Soft delete own account |
| GET | `/user` | Admin | List users |
| GET | `/user/:userId` | User | Get user by id |
| DELETE | `/user/:userId/hard` | Admin | Hard delete user |
| PATCH | `/user/fcm-token` | User | Add FCM token |
| DELETE | `/user/fcm-token` | User | Remove FCM token |
| PATCH | `/user/send-friend-request/:friendId` | User | Send friend request |
| PATCH | `/user/accept-friend-request/:requestId` | User | Accept friend request |
| PATCH | `/user/reject-friend-request/:requestId` | User | Reject friend request |
| PATCH | `/user/remove-friend/:friendId` | User | Remove friend |
| PATCH | `/user/block-user/:blockedId` | User | Block user |
| PATCH | `/user/unblock-user/:blockedId` | User | Unblock user |

### Posts

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/post` | User | List posts |
| POST | `/post` | User | Create post |
| GET | `/post/:postId` | Public | Get post |
| PUT | `/post/:postId` | Owner/Admin | Update post |
| DELETE | `/post/:postId` | Owner/Admin | Soft delete post |
| DELETE | `/post/:postId/hard` | Owner/Admin | Hard delete post |
| PATCH | `/post/reaction/:postId` | User | Toggle reaction |
| GET | `/post/news-feed` | User | Get news feed |
| GET | `/post/profile/:userId` | User | Get profile posts |
| GET | `/post/dashboard` | Admin | Dashboard totals |

### Comments

Mounted under `/post/:postId/comment`.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/post/:postId/comment` | Public | List comments |
| POST | `/post/:postId/comment` | User | Create comment |
| POST | `/post/:postId/comment/:commentId` | User | Reply |
| GET | `/post/:postId/comment/:id` | Public | Get comment |
| PUT | `/post/:postId/comment/:id` | Owner/Admin | Update comment |
| DELETE | `/post/:postId/comment/:id` | Owner/Admin | Soft delete comment |
| DELETE | `/post/:postId/comment/:id/hard` | Owner/Admin | Hard delete comment |
| PATCH | `/post/:postId/comment/reaction/:id` | User | Toggle reaction |

### Stories

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/story` | User | Create story |
| GET | `/story/feed` | User | Story feed |
| GET | `/story/profile/:userId` | User | Profile stories |
| GET | `/story/:storyId` | User | Get story |
| PATCH | `/story/:storyId/view` | User | Mark viewed |
| DELETE | `/story/:storyId` | Owner/Admin | Soft delete story |
| DELETE | `/story/:storyId/hard` | Owner/Admin | Hard delete story |

### Notifications

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/notification` | User | List notifications |
| POST | `/notification` | Admin | Create notification |
| GET | `/notification/:notificationId` | User | Get notification |
| PATCH | `/notification/:notificationId/read` | User | Mark as read |
| PUT | `/notification/:notificationId` | Admin | Update notification |
| DELETE | `/notification/:notificationId` | Admin | Soft delete notification |
| DELETE | `/notification/:notificationId/hard` | Admin | Hard delete notification |

## Soft Delete Cascades

Soft delete sets `isDeleted: true` and `deletedAt`.

Hard delete permanently removes the document.

Cascade rules:

| Deleted Resource | Cascade Behavior |
| --- | --- |
| User | Deletes related posts, comments, stories, notifications, and relationships |
| Post | Deletes child comments |
| Comment | Deletes nested replies |
| Story | Deletes only that story |
| Notification | Deletes only that notification |

## FCM Notifications

FCM is optional. If Firebase env values are empty, notifications are still saved, but push delivery is skipped safely.

Get these values from Firebase Console -> Project Settings -> Service Accounts -> Generate New Private Key:

```env
FCM_PROJECT_ID=project_id
FCM_CLIENT_EMAIL=client_email
FCM_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## Postman Testing Order

1. `GET /health`
2. `POST /auth/register`
3. Check email for OTP
4. `PATCH /auth/confirmEmail`
5. `POST /auth/login`
6. `GET /user/profile`
7. `POST /post`
8. `PATCH /post/reaction/:postId`
9. `POST /post/:postId/comment`
10. Register a second user
11. Send and accept friend request
12. `GET /post/news-feed`
13. `POST /story`
14. `GET /story/feed`
15. Make a user admin in MongoDB
16. `GET /post/dashboard`
17. `POST /notification`
18. Test soft delete and hard delete routes

Make user admin:

```js
db.users.updateOne(
  { email: "ammar@example.com" },
  { $set: { role: 1 } }
)
```

Then log in again.


## Troubleshooting

`Expected double-quoted property name in JSON`

Remove trailing commas from your JSON body.

`Authorization token is missing`

Add a Bearer token to the request.

`Admin access only`

Set the user's `role` to `1` in MongoDB and log in again.

`Email already exists`

Use a new email or remove the old test user from MongoDB.

## License

ISC
