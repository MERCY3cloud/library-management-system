import { BorrowStatus } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { BorrowRequestsService } from './borrow-requests.service';
export declare class BorrowRequestsController {
    private readonly borrowRequestsService;
    constructor(borrowRequestsService: BorrowRequestsService);
    create(request: AuthenticatedRequest, createDto: CreateBorrowRequestDto): Promise<{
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
            fineAmount: import("@prisma/client/runtime/library").Decimal;
            userId: number;
            bookId: number;
        })[];
    }>;
    findAll(status?: BorrowStatus, userId?: string, bookId?: string, page?: number, limit?: number): Promise<{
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
            fineAmount: import("@prisma/client/runtime/library").Decimal;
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
    updateStatus(id: number, updateDto: UpdateBorrowRequestStatusDto): Promise<{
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
        fineAmount: import("@prisma/client/runtime/library").Decimal;
        userId: number;
        bookId: number;
    }>;
}
