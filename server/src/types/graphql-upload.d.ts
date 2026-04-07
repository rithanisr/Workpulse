declare module 'graphql-upload/graphqlUploadExpress.mjs' {
  import { RequestHandler } from 'express';

  export default function graphqlUploadExpress(options?: {
    maxFieldSize?: number;
    maxFileSize?: number;
    maxFiles?: number;
  }): RequestHandler;
}

declare module 'graphql-upload/GraphQLUpload.mjs' {
  const GraphQLUpload: any;
  export default GraphQLUpload;
}
