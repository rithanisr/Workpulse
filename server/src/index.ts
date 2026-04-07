import express from 'express';
import path from 'path';
import { ApolloServer } from 'apollo-server-express';
import dotenv from 'dotenv';
import cors from 'cors';
import graphqlUploadExpress from 'graphql-upload/graphqlUploadExpress.mjs';
import { createContext } from './middleware/graphqlContext';
import allResolvers from './resolver/index.resolver';
import allTypeDefs from './schema/index.schema';
import connectDB from './database';

dotenv.config();
const Port = process.env.PORT || 4000;

const startServer = async () => {
  const app = express();

  app.use(express.json());
  app.use(graphqlUploadExpress({ maxFileSize: 5 * 1024 * 1024, maxFiles: 1 }));
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
  

  // ✅ Correct CORS setup
  app.use(
    cors({
      origin: ['http://localhost:3000'],
      credentials: true,
    })
  );

  const apolloServer = new ApolloServer({
    typeDefs: allTypeDefs,
    resolvers: allResolvers,
    context: createContext,
    introspection: true,
  });

  await connectDB();
  await apolloServer.start();

  apolloServer.applyMiddleware({
    app,  
    cors: false,
  });

  app.listen(Port, () =>
    console.log(`Server running at http://localhost:${Port}/graphql`)
  );
};

startServer().catch(console.error);
