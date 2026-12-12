import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { runSerializableTransaction } from '../prisma/serializable-transaction';
import { calculateFine } from './fine-calculator';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const ACTIVE_REQUEST_STATUSES = [
  BorrowStatus.PENDING,
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
];
const RESERVED_REQUEST_STATUSES = [
  BorrowStatus.APPROVED,
  BorrowStatus.BORROWED,
];

const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.PENDING]: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
  [BorrowStatus.REJECTED]: [],
  [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
  [BorrowStatus.RETURNED]: [],
};

function addCalendarDays(date: Date, days: number): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + days,
    ),
  );
}

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, createDto: CreateBorrowRequestDto) {
    return runSerializableTransaction(this.prisma, async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: createDto.bookIds } },
        select: { id: true },
      });
      const foundBookIds = new Set(books.map((book) => book.id));
      const missingBookIds = createDto.bookIds.filter(
        (bookId) => !foundBookIds.has(bookId),
      );

      if (missingBookIds.length > 0) {
        throw new NotFoundException(
          `Books not found: ${missingBookIds.join(', ')}`,
        );
      }

      for (const bookId of createDto.bookIds) {
        const existingRequest = await transaction.borrowRequest.findFirst({
          where: {
            userId,
            bookId,
            status: { in: ACTIVE_REQUEST_STATUSES },
          },
          select: { id: true },
        });

        if (existingRequest) {
          throw new ConflictException(
            `An active borrow request already exists for book ${bookId}`,
          );
        }
      }

      const requestDate = new Date();
      const dueDate = addCalendarDays(requestDate, LOAN_PERIOD_DAYS);
      const requests = [];

      for (const bookId of createDto.bookIds) {
        requests.push(
          await transaction.borrowRequest.create({
            data: {
              userId,
              bookId,
              requestDate,
              dueDate,
            },
            include: { book: true },
          }),
        );
      }

      return {
        message: 'Borrow requests created',
        data: requests,
      };
    });
  }

  async findAll(filters: {
    status?: BorrowStatus;
    userId?: number;
    bookId?: number;
    page: number;
    limit: number;
  }) {
    const where: Prisma.BorrowRequestWhereInput = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.bookId ? { bookId: filters.bookId } : {}),
    };
    const skip = (filters.page - 1) * filters.limit;

    const [requests, total] = await Promise.all([
      this.prisma.borrowRequest.findMany({
        where,
        skip,
        take: filters.limit,
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          book: true,
        },
        orderBy: { requestDate: 'desc' },
      }),
      this.prisma.borrowRequest.count({ where }),
    ]);

    return {
      data: requests,
      pagination: {
        total,
        page: filters.page,
        limit: filters.limit,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async updateStatus(id: number, status: BorrowStatus) {
    return runSerializableTransaction(this.prisma, async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({
        where: { id },
        include: { book: true },
      });

      if (!request) {
        throw new NotFoundException(`Borrow request ${id} not found`);
      }

      if (!ALLOWED_TRANSITIONS[request.status].includes(status)) {
        throw new BadRequestException(
          `Cannot change borrow request from ${request.status} to ${status}`,
        );
      }

      if (
        status === BorrowStatus.APPROVED ||
        status === BorrowStatus.BORROWED
      ) {
        const reservedCopies = await transaction.borrowRequest.count({
          where: {
            bookId: request.bookId,
            id: { not: request.id },
            status: { in: RESERVED_REQUEST_STATUSES },
          },
        });

        if (reservedCopies >= request.book.totalCopies) {
          throw new ConflictException('No copies are currently available');
        }
      }

      const data: Prisma.BorrowRequestUpdateInput = { status };

      if (status === BorrowStatus.BORROWED) {
        data.dueDate = addCalendarDays(new Date(), LOAN_PERIOD_DAYS);
      }

      if (status === BorrowStatus.RETURNED) {
        const returnDate = new Date();
        data.returnDate = returnDate;
        data.fineAmount = new Prisma.Decimal(
          calculateFine(request.dueDate, returnDate, FINE_RATE_PER_DAY),
        );
      }

      return transaction.borrowRequest.update({
        where: { id },
        data,
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
          book: true,
        },
      });
    });
  }
}
