import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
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

    const { id } = await params;
    const { action } = await req.json();

    if (!['accept', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

    const request = await prisma.friendRequest.findUnique({
      where: { id },
      select: { receiverId: true, senderId: true, status: true },
    });

    if (!request) {
      return NextResponse.json(
        { error: 'Friend request not found' },
        { status: 404 }
      );
    }

    if (request.receiverId !== decoded.userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    if (action === 'accept') {
      // Update friend request status
      await prisma.friendRequest.update({
        where: { id },
        data: { status: 'accepted' },
      });

      // Add friendship (bidirectional)
      await prisma.user.update({
        where: { id: request.senderId },
        data: {
          friends: {
            connect: { id: request.receiverId },
          },
        },
      });

      await prisma.user.update({
        where: { id: request.receiverId },
        data: {
          friends: {
            connect: { id: request.senderId },
          },
        },
      });
    } else if (action === 'reject') {
      // Reject - just update status, don't add to friends
      await prisma.friendRequest.update({
        where: { id },
        data: { status: 'rejected' },
      });
    }

    return NextResponse.json(
      { message: `Friend request ${action}ed successfully` },
      { status: 200 }
    );
  } catch (error) {
    console.error('Friend request action error:', error);
    return NextResponse.json(
      { error: 'Failed to process friend request' },
      { status: 500 }
    );
  }
}
