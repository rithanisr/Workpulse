import { AuthenticationError, ForbiddenError } from 'apollo-server-express';
import GraphQLUpload from 'graphql-upload/GraphQLUpload.mjs';
import { saveProfileImageBuffer } from '../../config/fileStorage';
import { uploadBufferToCloudinary } from '../../config/cloudinary';
import { streamToBuffer, validateUploadedImage } from '../../utils/upload';
import {
  ROLE,
  createEmployeeUser,
  deleteEmployeeUser,
  getAllEmployees,
  getEmployeeById,
  getRole,
  updateEmployeeUser,
  updateOwnEmployeeProfile,
  uploadEmployeeProfileImage,
} from './employee.model';

interface UploadedFile {
  filename: string;
  mimetype: string;
  encoding: string;
  createReadStream: () => NodeJS.ReadableStream;
}

const buildAbsoluteFileUrl = (request: any, filePath: string) => {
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

const requireAuth = (context: any) => {
  if (context?.authError) throw new AuthenticationError('Invalid or expired token');
  if (!context?.user) throw new AuthenticationError('You must be logged in');
};

const employeeResolvers = {
  Upload: GraphQLUpload,
  Query: {
    getAll: async (_: any, args: { page?: number; limit?: number; search?: string; role?: string; department?: string }, context: any) => {
      requireAuth(context);
      return getAllEmployees(args, context);
    },
    getData: async (_: any, { id }: { id: string }, context: any) => {
      requireAuth(context);
      return getEmployeeById(id, context);
    },
  },
  Mutation: {
    createData: async (_: any, { data }: { data: any }, context: any) => {
      requireAuth(context);

      if (getRole(context) !== ROLE.Admin) {
        throw new ForbiddenError('Only Admin can create user accounts');
      }

      return createEmployeeUser(data);
    },
    updateData: async (_: any, { id, data }: { id: string; data: any }, context: any) => {
      requireAuth(context);

      const contextRole = getRole(context);
      if (contextRole === ROLE.Employee) {
        throw new ForbiddenError('Employees can only update their own profile');
      }

      return updateEmployeeUser(id, data, String(contextRole));
    },
    updateMyProfile: async (_: any, { input }: { input: any }, context: any) => {
      requireAuth(context);

      const role = getRole(context);
      if (role !== ROLE.Employee && role !== ROLE.HR && role !== ROLE.Admin) {
        throw new ForbiddenError('Only admin, HR, and employee users can update their own profile');
      }

      return updateOwnEmployeeProfile(context.user.id, input);
    },
    uploadProfileImage: async (_: any, { file }: { file: Promise<UploadedFile> }, context: any) => {
      requireAuth(context);

      const uploadedFile = await file;
      validateUploadedImage(uploadedFile);

      const stream = uploadedFile.createReadStream();
      const fileBuffer = await streamToBuffer(stream);
      let imageUrl: string;

      try {
        imageUrl = await uploadBufferToCloudinary(fileBuffer);
      } catch (cloudinaryError) {
        const storedFilePath = await saveProfileImageBuffer(fileBuffer, uploadedFile.mimetype);
        imageUrl = buildAbsoluteFileUrl(context.req, storedFilePath);
        console.warn('Cloudinary upload failed, falling back to local file storage.', cloudinaryError);
      }

      return uploadEmployeeProfileImage(context.user.id, imageUrl);
    },
    deleteData: async (_: any, { id }: { id: string }, context: any) => {
      requireAuth(context);

      if (getRole(context) !== ROLE.Admin) {
        throw new ForbiddenError('You do not have permission to delete employees');
      }

      return deleteEmployeeUser(id);
    },
  },
};

export default employeeResolvers;
