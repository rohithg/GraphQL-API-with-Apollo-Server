# GraphQL API with Apollo Server

Production-grade GraphQL API showcasing advanced query patterns, mutations, subscriptions, and authentication.

## Features Demonstrated

- **GraphQL Schema Design**: Complex type relationships
- **Apollo Server**: Modern GraphQL server implementation
- **Authentication**: JWT-based auth system
- **Subscriptions**: Real-time updates with WebSocket
- **Resolvers**: Nested resolvers and data loaders
- **Context Management**: Request-scoped data

## Technologies

- Apollo Server
- GraphQL
- JWT Authentication
- PubSub for subscriptions
- Express.js

## Setup

\`\`\`bash
npm install
npm start
\`\`\`

GraphQL Playground: http://localhost:4000/graphql

## Example Queries

### Signup
\`\`\`graphql
mutation {
  signup(username: "john", email: "john@example.com", password: "password123") {
    token
    user {
      id
      username
    }
  }
}
\`\`\`

### Create Post
\`\`\`graphql
mutation {
  createPost(title: "My First Post", content: "Hello GraphQL!") {
    id
    title
    author {
      username
    }
  }
}
\`\`\`

### Subscribe to New Posts
\`\`\`graphql
subscription {
  postCreated {
    id
    title
    author {
      username
    }
  }
}
\`\`\`

## Architecture Highlights

1. **Type-safe**: GraphQL schema ensures type safety
2. **Real-time**: WebSocket subscriptions for live updates
3. **Secure**: JWT authentication and authorization
4. **Scalable**: Resolver-based architecture
5. **Developer-friendly**: GraphQL Playground included
