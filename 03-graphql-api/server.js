const express = require('express');
const { ApolloServer, gql, PubSub } = require('apollo-server-express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const pubsub = new PubSub();
const JWT_SECRET = 'your-secret-key-change-in-production';

// In-memory database (use real DB in production)
let users = [];
let posts = [];
let comments = [];

const typeDefs = gql\`
  type User {
    id: ID!
    username: String!
    email: String!
    posts: [Post!]!
    createdAt: String!
  }

  type Post {
    id: ID!
    title: String!
    content: String!
    author: User!
    comments: [Comment!]!
    likes: Int!
    createdAt: String!
  }

  type Comment {
    id: ID!
    content: String!
    author: User!
    post: Post!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    users: [User!]!
    user(id: ID!): User
    posts: [Post!]!
    post(id: ID!): Post
  }

  type Mutation {
    signup(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    createPost(title: String!, content: String!): Post!
    updatePost(id: ID!, title: String, content: String): Post!
    deletePost(id: ID!): Boolean!
    likePost(id: ID!): Post!
    createComment(postId: ID!, content: String!): Comment!
  }

  type Subscription {
    postCreated: Post!
    commentAdded(postId: ID!): Comment!
  }
\`;

const resolvers = {
  Query: {
    me: (_, __, { user }) => {
      if (!user) throw new Error('Not authenticated');
      return users.find(u => u.id === user.id);
    },
    users: () => users,
    user: (_, { id }) => users.find(u => u.id === id),
    posts: () => posts,
    post: (_, { id }) => posts.find(p => p.id === id),
  },
  
  Mutation: {
    signup: async (_, { username, email, password }) => {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        id: String(users.length + 1),
        username,
        email,
        password: hashedPassword,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
      const token = jwt.sign({ id: user.id }, JWT_SECRET);
      return { token, user };
    },
    
    login: async (_, { email, password }) => {
      const user = users.find(u => u.email === email);
      if (!user) throw new Error('User not found');
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error('Invalid password');
      const token = jwt.sign({ id: user.id }, JWT_SECRET);
      return { token, user };
    },
    
    createPost: (_, { title, content }, { user }) => {
      if (!user) throw new Error('Not authenticated');
      const post = {
        id: String(posts.length + 1),
        title,
        content,
        authorId: user.id,
        likes: 0,
        createdAt: new Date().toISOString(),
      };
      posts.push(post);
      pubsub.publish('POST_CREATED', { postCreated: post });
      return post;
    },
    
    likePost: (_, { id }) => {
      const post = posts.find(p => p.id === id);
      if (!post) throw new Error('Post not found');
      post.likes++;
      return post;
    },
    
    createComment: (_, { postId, content }, { user }) => {
      if (!user) throw new Error('Not authenticated');
      const comment = {
        id: String(comments.length + 1),
        content,
        authorId: user.id,
        postId,
        createdAt: new Date().toISOString(),
      };
      comments.push(comment);
      pubsub.publish('COMMENT_ADDED', { commentAdded: comment, postId });
      return comment;
    },
  },
  
  Subscription: {
    postCreated: {
      subscribe: () => pubsub.asyncIterator(['POST_CREATED']),
    },
    commentAdded: {
      subscribe: (_, { postId }) => pubsub.asyncIterator(['COMMENT_ADDED']),
    },
  },
  
  User: {
    posts: (user) => posts.filter(p => p.authorId === user.id),
  },
  
  Post: {
    author: (post) => users.find(u => u.id === post.authorId),
    comments: (post) => comments.filter(c => c.postId === post.id),
  },
  
  Comment: {
    author: (comment) => users.find(u => u.id === comment.authorId),
    post: (comment) => posts.find(p => p.id === comment.postId),
  },
};

const app = express();

const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: ({ req }) => {
    const token = req.headers.authorization || '';
    try {
      const user = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
      return { user };
    } catch (e) {
      return {};
    }
  },
});

server.start().then(() => {
  server.applyMiddleware({ app });
  
  app.listen(4000, () => {
    console.log(\`🚀 Server ready at http://localhost:4000\${server.graphqlPath}\`);
  });
});
