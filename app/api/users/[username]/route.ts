import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const { username } = await params;
    const token = req.cookies.get('token')?.value;

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        bio: true,
        avatar: true,
        coverImage: true,
        createdAt: true,
        posts: {
          select: {
            id: true,
            content: true,
            createdAt: true,
            _count: {
              select: {
                comments: true,
                likes: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            posts: true,
            friends: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    let isFriend = false;
    let hasRequestSent = false;

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.userId !== user.id) {
        // Check if they are friends (accepted friend request in either direction)
        const acceptedRequest = await prisma.friendRequest.findFirst({
          where: {
            status: 'accepted',
            OR: [
              {
                senderId: decoded.userId as string,
                receiverId: user.id,
              },
              {
                senderId: user.id,
                receiverId: decoded.userId as string,
              },
            ],
          },
        });

        isFriend = !!acceptedRequest;

        // Check if request was sent by current user (pending request)
        const pendingRequest = await prisma.friendRequest.findFirst({
          where: {
            status: 'pending',
            senderId: decoded.userId as string,
            receiverId: user.id,
          },
        });

        hasRequestSent = !!pendingRequest;
      }
    }

    return NextResponse.json(
      { user, isFriend, hasRequestSent },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const token = req.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { username } = await params;

    // Verify user can only update their own profile
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || user.id !== decoded.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { bio, avatar } = body;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(bio !== undefined && { bio }),
        ...(avatar !== undefined && { avatar }),
      },
    });

    return NextResponse.json({ user: updatedUser }, { status: 200 });
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}
