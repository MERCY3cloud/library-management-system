import { BookingStatus } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CreateSpaceDto } from './dto/create-space.dto';
import { BookingsService } from './bookings.service';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    findSpaces(): import("@prisma/client").Prisma.PrismaPromise<{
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
    createBooking(request: AuthenticatedRequest, createDto: CreateBookingDto): Promise<{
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
    findAll(status?: BookingStatus, spaceId?: string, userId?: string, bookingDate?: string, page?: number, limit?: number): Promise<{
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
