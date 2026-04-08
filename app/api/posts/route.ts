import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = 10;
    const skip = (page - 1) * limit;

    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
            name: true,
          },
        },
        comments: {
          include: {
            author: {
              select: { id: true, username: true, avatar: true },
            },
          },
        },
        likes: { select: { userId: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.post.count();

    return NextResponse.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // 1. Parse FormData
    const formData = await req.formData();
    const content = formData.get('content') as string;
    const imageFile = formData.get('image') as File | null;
    const videoFile = formData.get('video') as File | null;

    if (!content && !imageFile && !videoFile) {
      return NextResponse.json({ error: 'Post cannot be empty' }, { status: 400 });
    }

    let imageUrl = '';
    let videoUrl = '';

    // 2. Helper function to upload to Cloudinary using Buffer
    const uploadToCloudinary = async (file: File, resourceType: 'image' | 'video') => {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      return new Promise<string>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { resource_type: resourceType, folder: 'posts' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result?.secure_url || '');
          }
        );
        uploadStream.end(buffer);
      });
    };

    // 3. Process Uploads if files exist
    if (imageFile) {
      imageUrl = await uploadToCloudinary(imageFile, 'image');
    }

    if (videoFile) {
      videoUrl = await uploadToCloudinary(videoFile, 'video');
    }

    // 4. Create Post in Database
    const post = await prisma.post.create({
      data: {
        content,
        imageUrl,
        videoUrl,
        authorId: user.userId,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
            name: true,
          },
        },
        comments: true,
        likes: true,
      },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error: any) {
    console.error('Create post error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create post' }, { status: 500 });
  }
}