import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const getPublicIdFromUrl = (url: string) => {
  const parts = url.split('/');
  const fileNameWithExtension = parts.pop() || '';
  const publicIdWithFolder = parts.slice(parts.indexOf('upload') + 2).join('/');
  const publicId = fileNameWithExtension.split('.')[0];
  return publicIdWithFolder ? `${publicIdWithFolder}/${publicId}` : publicId;
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const post = await prisma.post.findUnique({
      where: { id },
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
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        likes: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ post }, { status: 200 });
  } catch (error) {
    console.error('Get post error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch post' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { id } = await params;

    // 1. Fetch the post to get the authorId and media URLs
    const post = await prisma.post.findUnique({
      where: { id },
      select: { authorId: true, imageUrl: true, videoUrl: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // 2. Authorization check
    if (post.authorId !== user.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // 3. Delete from Cloudinary if media exists
    if (post.imageUrl) {
      const imagePublicId = getPublicIdFromUrl(post.imageUrl);
      await cloudinary.uploader.destroy(imagePublicId);
    }

    if (post.videoUrl) {
      const videoPublicId = getPublicIdFromUrl(post.videoUrl);
      // Videos require specifying the resource_type
      await cloudinary.uploader.destroy(videoPublicId, { resource_type: 'video' });
    }

    // 4. Delete the post from Prisma database
    await prisma.post.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: 'Post and associated media deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete post error:', error);
    return NextResponse.json(
      { error: 'Failed to delete post' },
      { status: 500 }
    );
  }
}
