import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CreateSpaceDto } from './dto/create-space.dto';
export declare class BookingsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findSpaces(): Prisma.PrismaPromise<{
        name: string;
        id: number;
        description: string | null;
        capacity: number;
    }[]>;
    createSpace(createDto: CreateSpaceDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
        description: string | null;
        updatedAt: Date;
        capacity: number;
    }>;
    createBooking(userId: number, createDto: CreateBookingDto): Promise<{
        user: {
            name: string;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        space: {
            name: string;
            id: number;
            createdAt: Date;
            description: string | null;
            updatedAt: Date;
            capacity: number;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.BookingStatus;
        userId: number;
        spaceId: number;
        bookingDate: Date;
        startTime: Date;
        endTime: Date;
    }>;
    findAll(filters: {
        status?: BookingStatus;
        spaceId?: number;
        userId?: number;
        bookingDate?: string;
        page: number;
        limit: number;
    }): Promise<{
        data: ({
            user: {
                name: string;
                id: number;
                email: string;
                role: import("@prisma/client").$Enums.Role;
            };
            space: {
                name: string;
                id: number;
                createdAt: Date;
                description: string | null;
                updatedAt: Date;
                capacity: number;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.BookingStatus;
            userId: number;
            spaceId: number;
            bookingDate: Date;
            startTime: Date;
            endTime: Date;
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
}
