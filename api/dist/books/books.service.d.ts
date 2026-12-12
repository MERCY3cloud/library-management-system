import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
export declare class BooksService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createBookDto: CreateBookDto): Promise<{
        genre: {
            name: string;
            id: number;
            createdAt: Date;
        };
    } & {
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
    }>;
    findAll(genreId?: number, search?: string, page?: number, limit?: number): Promise<{
        data: ({
            genre: {
                name: string;
                id: number;
                createdAt: Date;
            };
        } & {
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
        })[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: number): Promise<{
        genre: {
            name: string;
            id: number;
            createdAt: Date;
        };
        reviews: {
            id: number;
            createdAt: Date;
            rating: number;
            comment: string | null;
            bookId: number;
            userId: number;
        }[];
    } & {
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
    }>;
    update(id: number, updateBookDto: UpdateBookDto): Promise<{
        genre: {
            name: string;
            id: number;
            createdAt: Date;
        };
    } & {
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
    }>;
    remove(id: number): Promise<{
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
    }>;
}
