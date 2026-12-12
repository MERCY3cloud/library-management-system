"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BorrowRequestsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const serializable_transaction_1 = require("../prisma/serializable-transaction");
const fine_calculator_1 = require("./fine-calculator");
const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const ACTIVE_REQUEST_STATUSES = [
    client_1.BorrowStatus.PENDING,
    client_1.BorrowStatus.APPROVED,
    client_1.BorrowStatus.BORROWED,
];
const RESERVED_REQUEST_STATUSES = [
    client_1.BorrowStatus.APPROVED,
    client_1.BorrowStatus.BORROWED,
];
const ALLOWED_TRANSITIONS = {
    [client_1.BorrowStatus.PENDING]: [client_1.BorrowStatus.APPROVED, client_1.BorrowStatus.REJECTED],
    [client_1.BorrowStatus.APPROVED]: [client_1.BorrowStatus.BORROWED, client_1.BorrowStatus.REJECTED],
    [client_1.BorrowStatus.REJECTED]: [],
    [client_1.BorrowStatus.BORROWED]: [client_1.BorrowStatus.RETURNED],
    [client_1.BorrowStatus.RETURNED]: [],
};
function addCalendarDays(date, days) {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days));
}
let BorrowRequestsService = class BorrowRequestsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, createDto) {
        return (0, serializable_transaction_1.runSerializableTransaction)(this.prisma, async (transaction) => {
            const books = await transaction.book.findMany({
                where: { id: { in: createDto.bookIds } },
                select: { id: true },
            });
            const foundBookIds = new Set(books.map((book) => book.id));
            const missingBookIds = createDto.bookIds.filter((bookId) => !foundBookIds.has(bookId));
            if (missingBookIds.length > 0) {
                throw new common_1.NotFoundException(`Books not found: ${missingBookIds.join(', ')}`);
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
                    throw new common_1.ConflictException(`An active borrow request already exists for book ${bookId}`);
                }
            }
            const requestDate = new Date();
            const dueDate = addCalendarDays(requestDate, LOAN_PERIOD_DAYS);
            const requests = [];
            for (const bookId of createDto.bookIds) {
                requests.push(await transaction.borrowRequest.create({
                    data: {
                        userId,
                        bookId,
                        requestDate,
                        dueDate,
                    },
                    include: { book: true },
                }));
            }
            return {
                message: 'Borrow requests created',
                data: requests,
            };
        });
    }
    async findAll(filters) {
        const where = {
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
    async updateStatus(id, status) {
        return (0, serializable_transaction_1.runSerializableTransaction)(this.prisma, async (transaction) => {
            const request = await transaction.borrowRequest.findUnique({
                where: { id },
                include: { book: true },
            });
            if (!request) {
                throw new common_1.NotFoundException(`Borrow request ${id} not found`);
            }
            if (!ALLOWED_TRANSITIONS[request.status].includes(status)) {
                throw new common_1.BadRequestException(`Cannot change borrow request from ${request.status} to ${status}`);
            }
            if (status === client_1.BorrowStatus.APPROVED ||
                status === client_1.BorrowStatus.BORROWED) {
                const reservedCopies = await transaction.borrowRequest.count({
                    where: {
                        bookId: request.bookId,
                        id: { not: request.id },
                        status: { in: RESERVED_REQUEST_STATUSES },
                    },
                });
                if (reservedCopies >= request.book.totalCopies) {
                    throw new common_1.ConflictException('No copies are currently available');
                }
            }
            const data = { status };
            if (status === client_1.BorrowStatus.BORROWED) {
                data.dueDate = addCalendarDays(new Date(), LOAN_PERIOD_DAYS);
            }
            if (status === client_1.BorrowStatus.RETURNED) {
                const returnDate = new Date();
                data.returnDate = returnDate;
                data.fineAmount = new client_1.Prisma.Decimal((0, fine_calculator_1.calculateFine)(request.dueDate, returnDate, FINE_RATE_PER_DAY));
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
};
exports.BorrowRequestsService = BorrowRequestsService;
exports.BorrowRequestsService = BorrowRequestsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BorrowRequestsService);
//# sourceMappingURL=borrow-requests.service.js.map