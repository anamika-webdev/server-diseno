
import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    console.log('Upload request received');
    const data = await request.formData();
    console.log('Form data entries:', Object.fromEntries(data));

    const file: File | null = data.get('image') as unknown as File;
    console.log('File details:', file);

    if (!file) {
      console.log('No file uploaded');
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    console.log('File type:', file.type, 'Allowed:', allowedTypes);
    if (!allowedTypes.includes(file.type)) {
      console.log('Invalid file type');
      return NextResponse.json({ error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' }, { status: 400 });
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    console.log('File size:', file.size, 'Max:', maxSize);
    if (file.size > maxSize) {
      console.log('File too large');
      return NextResponse.json({ error: 'File size too large. Maximum 10MB allowed.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}-${randomString}.${fileExtension}`;

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    console.log('Upload dir:', uploadDir);
    if (!existsSync(uploadDir)) {
      console.log('Creating upload dir');
      await mkdir(uploadDir, { recursive: true });
    }

    const filePath = join(uploadDir, fileName);
    console.log('Saving to:', filePath);
    await writeFile(filePath, buffer);
    console.log('File saved successfully');

    const fileUrl = `/public/uploads/${fileName}`;
    console.log('Returning URL:', fileUrl);

    return NextResponse.json({
      url: fileUrl,
      filename: fileName,
      originalName: file.name,
      size: file.size,
      type: file.type
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};
