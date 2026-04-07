import React, { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Alert, Box, Button, Typography } from '@mui/material';
import { UPLOAD_PROFILE_IMAGE } from './Updateql';

interface UploadProfileImageResponse {
  uploadProfileImage: {
    message: string;
    profileImage: string;
  };
}

interface ProfileImageUploadProps {
  currentImage?: string;
  onUploaded: (imageUrl: string) => void;
}

const ProfileImageUpload: React.FC<ProfileImageUploadProps> = ({ currentImage, onUploaded }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(currentImage ?? '');
  const [uploadError, setUploadError] = useState<string>('');

  const [uploadProfileImage, { loading }] = useMutation<UploadProfileImageResponse>(UPLOAD_PROFILE_IMAGE, {
    onCompleted: (data) => {
      const uploadedImageUrl = data.uploadProfileImage.profileImage;
      setPreviewUrl(uploadedImageUrl);
      onUploaded(uploadedImageUrl);
      setSelectedFile(null);
      setUploadError('');
    },
    onError: (error) => {
      setUploadError(error.message || 'Failed to upload image');
    },
  });

  useEffect(() => {
    setPreviewUrl(currentImage ?? '');
  }, [currentImage]);

  useEffect(() => {
    if (!selectedFile) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please choose an image first');
      return;
    }

    await uploadProfileImage({
      variables: {
        file: selectedFile,
      },
    });
  };

  return (
    <Box sx={{ width: '100%', mb: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 1 }}>
        Profile Image
      </Typography>

      {previewUrl ? (
        <Box
          component="img"
          src={previewUrl}
          alt="Profile preview"
          sx={{
            width: 120,
            height: 120,
            objectFit: 'cover',
            borderRadius: '50%',
            border: '1px solid #ddd',
            mb: 2,
          }}
        />
      ) : (
        <Typography variant="body2" sx={{ mb: 2 }}>
          No profile image selected
        </Typography>
      )}

      <Button variant="outlined" component="label" sx={{ mr: 2 }}>
        Choose Image
        <input
          hidden
          accept="image/png,image/jpeg,image/webp"
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            setSelectedFile(file);
            setUploadError('');
          }}
        />
      </Button>

      <Button variant="contained" onClick={handleUpload} disabled={loading}>
        {loading ? 'Uploading...' : 'Upload Image'}
      </Button>

      {uploadError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {uploadError}
        </Alert>
      )}
    </Box>
  );
};

export default ProfileImageUpload;
