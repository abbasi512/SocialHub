import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const requests = await prisma.friendRequest.findMany({
      where: {
        receiverId: user.userId,
        status: 'pending',
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json({ requests }, { status: 200 });
  } catch (error) {
    console.error('Get friend requests error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch friend requests' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const { receiverId } = await req.json();

    if (!receiverId) {
      return NextResponse.json(
        { error: 'receiverId is required' },
        { status: 400 }
      );
    }

    if (receiverId === user.userId) {
      return NextResponse.json(
        { error: 'Cannot send friend request to yourself' },
        { status: 400 }
      );
    }

    // Check if already sent
    const existing = await prisma.friendRequest.findUnique({
      where: {
        senderId_receiverId: {
          senderId: user.userId,
          receiverId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Friend request already sent' },
        { status: 400 }
      );
    }

    const request = await prisma.friendRequest.create({
      data: {
        senderId: user.userId,
        receiverId,
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (error) {
    console.error('Create friend request error:', error);
    return NextResponse.json(
      { error: 'Failed to create friend request' },
      { status: 500 }
    );
  }
}
