"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const apollo_server_express_1 = require("apollo-server-express");
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const graphqlUploadExpress_mjs_1 = __importDefault(require("graphql-upload/graphqlUploadExpress.mjs"));
const graphqlContext_1 = require("./middleware/graphqlContext");
const index_resolver_1 = __importDefault(require("./resolver/index.resolver"));
const index_schema_1 = __importDefault(require("./schema/index.schema"));
const database_1 = __importDefault(require("./database"));
dotenv_1.default.config();
const Port = process.env.PORT || 4000;
const allowedOrigins = String(process.env.CLIENT_URL ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const startServer = async () => {
    const app = (0, express_1.default)();
    app.use(express_1.default.json());
    app.use((0, graphqlUploadExpress_mjs_1.default)({ maxFileSize: 5 * 1024 * 1024, maxFiles: 1 }));
    app.use('/uploads', express_1.default.static(path_1.default.join(process.cwd(), 'uploads')));
    app.use((0, cors_1.default)({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
                return;
            }
            callback(new Error('Not allowed by CORS'));
        },
        credentials: true,
    }));
    const apolloServer = new apollo_server_express_1.ApolloServer({
        typeDefs: index_schema_1.default,
        resolvers: index_resolver_1.default,
        context: graphqlContext_1.createContext,
        introspection: true,
    });
    await (0, database_1.default)();
    await apolloServer.start();
    apolloServer.applyMiddleware({
        app,
        cors: false,
    });
    app.listen(Port, () => console.log(`Server running on port ${Port}`));
};
startServer().catch(console.error);
