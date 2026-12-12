import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
export declare class BorrowRequestsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: number, createDto: CreateBorrowRequestDto): Promise<{
        message: string;
        data: ({
            book: {
                id: number;
                createdAt: Date;
                title: string;
                author: string;
                isbn: string;
                totalCopies: number;
                genreId: number;
                description: string | null;
                publishedAt: Date | null;
                updatedAt: Date;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.BorrowStatus;
            requestDate: Date;
            dueDate: Date;
            returnDate: Date | null;
            fineAmount: Prisma.Decimal;
            userId: number;
            bookId: number;
        })[];
    }>;
    findAll(filters: {
        status?: BorrowStatus;
        userId?: number;
        bookId?: number;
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
            book: {
                id: number;
                createdAt: Date;
                title: string;
                author: string;
                isbn: string;
                totalCopies: number;
                genreId: number;
                description: string | null;
                publishedAt: Date | null;
                updatedAt: Date;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.BorrowStatus;
            requestDate: Date;
            dueDate: Date;
            returnDate: Date | null;
            fineAmount: Prisma.Decimal;
            userId: number;
            bookId: number;
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateStatus(id: number, status: BorrowStatus): Promise<{
        user: {
            name: string;
            id: number;
            email: string;
            role: import("@prisma/client").$Enums.Role;
        };
        book: {
            id: number;
            createdAt: Date;
            title: string;
            author: string;
            isbn: string;
            totalCopies: number;
            genreId: number;
            description: string | null;
            publishedAt: Date | null;
            updatedAt: Date;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.BorrowStatus;
        requestDate: Date;
        dueDate: Date;
        returnDate: Date | null;
        fineAmount: Prisma.Decimal;
        userId: number;
        bookId: number;
    }>;
}
