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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const serializable_transaction_1 = require("../prisma/serializable-transaction");
const CONFLICTING_STATUSES = [
    client_1.BookingStatus.PENDING,
    client_1.BookingStatus.CONFIRMED,
];
function toTimeValue(time) {
    return new Date(`1970-01-01T${time}:00.000Z`);
}
let BookingsService = class BookingsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async createSpace(createDto) {
        try {
            return await this.prisma.space.create({ data: createDto });
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new common_1.ConflictException('A space with this name already exists');
            }
            throw error;
        }
    }
    createBooking(userId, createDto) {
        if (createDto.endTime <= createDto.startTime) {
            throw new common_1.BadRequestException('End time must be later than start time');
        }
        const bookingDate = new Date(`${createDto.bookingDate}T00:00:00.000Z`);
        const startTime = toTimeValue(createDto.startTime);
        const endTime = toTimeValue(createDto.endTime);
        return (0, serializable_transaction_1.runSerializableTransaction)(this.prisma, async (transaction) => {
            const space = await transaction.space.findUnique({
                where: { id: createDto.spaceId },
                select: { id: true },
            });
            if (!space) {
                throw new common_1.NotFoundException(`Space ${createDto.spaceId} not found`);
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
                throw new common_1.ConflictException('This space is already booked for part of that time');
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
    async findAll(filters) {
        const where = {
            ...(filters.status ? { status: filters.status } : {}),
            ...(filters.spaceId ? { spaceId: filters.spaceId } : {}),
            ...(filters.userId ? { userId: filters.userId } : {}),
            ...(filters.bookingDate
                ? {
                    bookingDate: new Date(`${filters.bookingDate}T00:00:00.000Z`),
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
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map