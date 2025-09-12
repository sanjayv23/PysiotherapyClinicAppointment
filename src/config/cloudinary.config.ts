import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME as string,
  api_key: process.env.CLOUDINARY_API_KEY as string,
  api_secret: process.env.CLOUDINARY_SECRET_KEY as string,
});

console.log('✅ Cloudinary config loaded:', {
  name: process.env.CLOUDINARY_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_SECRET_KEY ? '****' : 'MISSING',
});

export const handleUpload = async (file: string) => {
  try {
    const res = await cloudinary.uploader.upload(file, {
      resource_type: 'auto',
    });
    return res;
  } catch (error) {
    console.error('❌ Cloudinary upload error:', error);
    throw error;
  }
};

export default cloudinary;