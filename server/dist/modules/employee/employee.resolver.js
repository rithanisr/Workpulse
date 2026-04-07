"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const GraphQLUpload_mjs_1 = __importDefault(require("graphql-upload/GraphQLUpload.mjs"));
const fileStorage_1 = require("../../config/fileStorage");
const cloudinary_1 = require("../../config/cloudinary");
const upload_1 = require("../../utils/upload");
const employee_model_1 = require("./employee.model");
const buildAbsoluteFileUrl = (request, filePath) => {
    const configuredBaseUrl = String(process.env.SERVER_PUBLIC_URL ?? '').trim();
    if (configuredBaseUrl) {
        return `${configuredBaseUrl.replace(/\/$/, '')}${filePath}`;
    }
    const forwardedProto = String(request?.headers?.['x-forwarded-proto'] ?? '').trim();
    const protocol = forwardedProto || request?.protocol || 'http';
    const host = String(request?.headers?.host ?? '').trim();
    if (!host) {
        return filePath;
    }
    return `${protocol}://${host}${filePath}`;
};
const requireAuth = (context) => {
    if (context?.authError)
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    if (!context?.user)
        throw new apollo_server_express_1.AuthenticationError('You must be logged in');
};
const employeeResolvers = {
    Upload: GraphQLUpload_mjs_1.default,
    Query: {
        getAll: async (_, args, context) => {
            requireAuth(context);
            return (0, employee_model_1.getAllEmployees)(args, context);
        },
        getData: async (_, { id }, context) => {
            requireAuth(context);
            return (0, employee_model_1.getEmployeeById)(id, context);
        },
    },
    Mutation: {
        createData: async (_, { data }, context) => {
            requireAuth(context);
            if ((0, employee_model_1.getRole)(context) !== employee_model_1.ROLE.Admin) {
                throw new apollo_server_express_1.ForbiddenError('Only Admin can create user accounts');
            }
            return (0, employee_model_1.createEmployeeUser)(data);
        },
        updateData: async (_, { id, data }, context) => {
            requireAuth(context);
            const contextRole = (0, employee_model_1.getRole)(context);
            if (contextRole === employee_model_1.ROLE.Employee) {
                throw new apollo_server_express_1.ForbiddenError('Employees can only update their own profile');
            }
            return (0, employee_model_1.updateEmployeeUser)(id, data, String(contextRole));
        },
        updateMyProfile: async (_, { input }, context) => {
            requireAuth(context);
            const role = (0, employee_model_1.getRole)(context);
            if (role !== employee_model_1.ROLE.Employee && role !== employee_model_1.ROLE.HR && role !== employee_model_1.ROLE.Admin) {
                throw new apollo_server_express_1.ForbiddenError('Only admin, HR, and employee users can update their own profile');
            }
            return (0, employee_model_1.updateOwnEmployeeProfile)(context.user.id, input);
        },
        uploadProfileImage: async (_, { file }, context) => {
            requireAuth(context);
            const uploadedFile = await file;
            (0, upload_1.validateUploadedImage)(uploadedFile);
            const stream = uploadedFile.createReadStream();
            const fileBuffer = await (0, upload_1.streamToBuffer)(stream);
            let imageUrl;
            try {
                imageUrl = await (0, cloudinary_1.uploadBufferToCloudinary)(fileBuffer);
            }
            catch (cloudinaryError) {
                const storedFilePath = await (0, fileStorage_1.saveProfileImageBuffer)(fileBuffer, uploadedFile.mimetype);
                imageUrl = buildAbsoluteFileUrl(context.req, storedFilePath);
                console.warn('Cloudinary upload failed, falling back to local file storage.', cloudinaryError);
            }
            return (0, employee_model_1.uploadEmployeeProfileImage)(context.user.id, imageUrl);
        },
        deleteData: async (_, { id }, context) => {
            requireAuth(context);
            if ((0, employee_model_1.getRole)(context) !== employee_model_1.ROLE.Admin) {
                throw new apollo_server_express_1.ForbiddenError('You do not have permission to delete employees');
            }
            return (0, employee_model_1.deleteEmployeeUser)(id);
        },
    },
};
exports.default = employeeResolvers;
