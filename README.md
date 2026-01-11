# Social App — Backend

Production-oriented backend for a social media application, built with **Express, TypeScript, and MongoDB**.  
The server exposes **REST and GraphQL APIs**, supports **real-time communication via Socket.IO**, handles **media uploads to AWS S3**, and uses **JWT-based authentication with token invalidation**.

This repository contains the **backend only** and is designed to integrate with any web or mobile frontend.

---

## Why This Project Exists

This backend was built as a real-world foundation for social features, focusing on:
- Clean modular architecture
- Secure authentication and authorization
- Scalability (pagination, repositories, services)
- Cloud-ready integrations (S3, JWT, sockets)

It is not a demo or tutorial project — it reflects production-oriented patterns and tradeoffs.

---

## Core Features

### Authentication & Security
- Local authentication (signup, signin, logout, token refresh)
- Password hashing with bcrypt
- JWT access & refresh tokens
- Server-side token invalidation via blacklist
- Token-based Socket.IO handshake validation

Relevant code:
- `auth.service.ts`
- `authentication.middleware.ts`
- `BlackListedTokenRepository`

---

### User & Profile Management
- Update profile data
- Upload profile and cover images
- Secure media access using signed S3 URLs
- Account deletion

Relevant code:
- `profile.service.ts`
- `S3ClientService`

---

### Posts & Media
- Create posts with optional file attachments
- Tag users (validated against friendships)
- Paginated post listing
- MongoDB pagination via `mongoose-paginate-v2`

Relevant code:
- `posts.service.ts`
- `PostModel`

---

### Comments & Replies
- Comments with nested replies
- Optional file attachments
- Paginated comment retrieval

Relevant code:
- `comments.service.ts`
- `CommentModel`

---

### Social Graph
- Friend request handling
- Friendship validation for interactions
- Basic conversation and group lookup

Relevant code:
- `FriendShipModel`
- `conversationModel`

---

### GraphQL API
- Minimal GraphQL setup alongside REST
- User queries via a centralized schema and resolvers

Relevant code:
- `MainSchema`
- `user.resolvers.ts`

---

### Real-Time Communication
- Socket.IO integration
- Authenticated socket connections
- Designed for presence, notifications, and messaging

Relevant code:
- `InitializeIO`
- `socket.gateway.ts`

---

### Validation, Utilities & Infrastructure
- Input validation using Zod
- Centralized HTTP exceptions
- Standardized API responses
- Encryption utilities (phone numbers, secrets)
- Pagination helpers
- Email service via Nodemailer

---

## Architecture Overview
```
src/
├── DB/
│ ├── Models/ # Mongoose schemas
│ ├── Repositories/ # DB access layer
│ └── db.connection.ts
├── Modules/
│ ├── Users/
│ ├── Posts/
│ ├── Comments/
│ └── controllers.index.ts
├── Middleware/
├── Utils/
├── GraphQl/
├── Gateways/ # Socket.IO
└── index.ts # Application entrypoint
```


### Key Design Decisions
- **Repository pattern** to isolate persistence logic
- **Service layer** for business rules
- **JWT blacklist** for logout & token invalidation
- **Signed S3 URLs** for secure media access
- **REST + GraphQL** coexistence

---

## Important Entry Points

- Server bootstrap: `src/index.ts`
- DB connection: `src/DB/db.connection.ts`
- Controllers registry: `src/Modules/controllers.index.ts`
- Auth middleware: `src/Middleware/authentication.middleware.ts`
- GraphQL schema: `src/GraphQl/main.gql.ts`
- Socket.IO initializer: `src/Gateways/SocketIo/socket.gateway.ts`

---

## Environment Variables

Create a `.env` file and provide the following:
```
### Server & Database
PORT=
DB_URL_LOCAL=

### Authentication
JWT_SECRET=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=
JWT_REFRESH_EXPIRES_IN=
SALT_ROUNDS=

### Encryption
IV_LENGTH=
ENCRYPTION_SECRET_KEY=

### AWS S3
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_BUCKET_NAME=
AWS_KEY_FOLDER=

### Email (SMTP)
USER_EMAIL=
USER_PASSWORD=
```

## Running the Project (Development)

### 1. Install dependencies
```
npm install
```
### 2. Add environment variables
#### Create a .env file using the variables listed above.
### 3. Start the server
```
npx ts-node src/index.ts
```
### Available Endpoints
```
REST API: /api/*

GraphQL: POST /graphql

Socket.IO: initialized at server startup

```
### Operational Notes

- Multer stores files temporarily on disk before upload to S3

- Token blacklist collection requires TTL cleanup for production

- Access logs are written to access.log

- Pagination is implemented using mongoose-paginate-v2
