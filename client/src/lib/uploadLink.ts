import { ApolloLink, FetchResult, Observable, Operation } from '@apollo/client';
import { print } from 'graphql';

type ExtractedFile = {
  file: File | Blob;
  paths: string[];
};

const isExtractableFile = (value: unknown): value is File | Blob =>
  typeof File !== 'undefined' && value instanceof File
    ? true
    : typeof Blob !== 'undefined' && value instanceof Blob;

const extractFiles = (value: unknown, path: string, files: ExtractedFile[]): unknown => {
  if (isExtractableFile(value)) {
    const existing = files.find((entry) => entry.file === value);
    if (existing) {
      existing.paths.push(path);
    } else {
      files.push({ file: value, paths: [path] });
    }

    return null;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => extractFiles(item, `${path}.${index}`, files));
  }

  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce<Record<string, unknown>>((acc, [key, nestedValue]) => {
      acc[key] = extractFiles(nestedValue, `${path}.${key}`, files);
      return acc;
    }, {});
  }

  return value;
};

const createMultipartBody = (operation: Operation) => {
  const files: ExtractedFile[] = [];
  const variables = extractFiles(operation.variables, 'variables', files);

  if (!files.length) {
    return null;
  }

  const formData = new FormData();
  formData.append(
    'operations',
    JSON.stringify({
      query: print(operation.query),
      variables,
      operationName: operation.operationName,
    })
  );

  const map = files.reduce<Record<string, string[]>>((acc, entry, index) => {
    acc[String(index)] = entry.paths;
    return acc;
  }, {});

  formData.append('map', JSON.stringify(map));

  files.forEach((entry, index) => {
    const filename = entry.file instanceof File ? entry.file.name : `upload-${index}`;
    formData.append(String(index), entry.file, filename);
  });

  return formData;
};

export const createUploadLink = ({ uri }: { uri: string }) =>
  new ApolloLink((operation) =>
    new Observable<FetchResult>((observer) => {
      const context = operation.getContext();
      const headers = context.headers ?? {};
      const body = createMultipartBody(operation);

      const fetchOptions: RequestInit = body
        ? {
            method: 'POST',
            headers,
            body,
          }
        : {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              ...headers,
            },
            body: JSON.stringify({
              query: print(operation.query),
              variables: operation.variables,
              operationName: operation.operationName,
            }),
          };

      fetch(uri, fetchOptions)
        .then(async (response) => {
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result?.errors?.[0]?.message || 'GraphQL request failed');
          }

          observer.next(result);
          observer.complete();
        })
        .catch((error) => {
          observer.error(error);
        });
    })
  );
