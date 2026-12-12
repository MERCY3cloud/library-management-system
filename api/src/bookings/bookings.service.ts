import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { runSerializableTransaction } from '../prisma/serializable-transaction';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CreateSpaceDto } from './dto/create-space.dto';

const CONFLICTING_STATUSES = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
];

function toTimeValue(time: string): Date {
  return new Date(`1970-01-01T${time}:00.000Z`);
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        capacity: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async createSpace(createDto: CreateSpaceDto) {
    try {
      return await this.prisma.space.create({ data: createDto });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A space with this name already exists');
      }
      throw error;
    }
  }

  createBooking(userId: number, createDto: CreateBookingDto) {
    if (createDto.endTime <= createDto.startTime) {
      throw new BadRequestException('End time must be later than start time');
    }

    const bookingDate = new Date(`${createDto.bookingDate}T00:00:00.000Z`);
    const startTime = toTimeValue(createDto.startTime);
    const endTime = toTimeValue(createDto.endTime);

    return runSerializableTransaction(this.prisma, async (transaction) => {
      const space = await transaction.space.findUnique({
        where: { id: createDto.spaceId },
        select: { id: true },
      });

      if (!space) {
        throw new NotFoundException(`Space ${createDto.spaceId} not found`);
      }

      const conflict = await transaction.booking.findFirst({
        where: {
          spaceId: createDto.spaceId,
          bookingDate,
          status: { in: CONFLICTING_STATUSES },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new ConflictException(
          'This space is already booked for part of that time',
        );
      }

      return transaction.booking.create({
        data: {
          userId,
          spaceId: createDto.spaceId,
          bookingDate,
          startTime,
          endTime,
        },
        include: {
          space: true,
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });
    });
  }

  async findAll(filters: {
    status?: BookingStatus;
    spaceId?: number;
    userId?: number;
    bookingDate?: string;
    page: number;
    limit: number;
  }) {
    const where: Prisma.BookingWhereInput = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.spaceId ? { spaceId: filters.spaceId } : {}),
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.bookingDate
        ? {
            bookingDate: new Date(
              `${filters.bookingDate}T00:00:00.000Z`,
            ),
          }
        : {}),
    };
    const skip = (filters.page - 1) * filters.limit;

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        skip,
        take: filters.limit,
        include: {
          space: true,
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
        orderBy: [{ bookingDate: 'asc' }, { startTime: 'asc' }],
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data: bookings,
      pagination: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }
}
