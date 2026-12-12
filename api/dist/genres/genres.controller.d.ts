import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { UpdateGenreDto } from './dto/update-genre.dto';
export declare class GenresController {
    private readonly genresService;
    constructor(genresService: GenresService);
    create(createGenreDto: CreateGenreDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
    findAll(): Promise<({
        _count: {
            books: number;
        };
    } & {
        name: string;
        id: number;
        createdAt: Date;
    })[]>;
    findOne(id: number): Promise<{
        books: {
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
        }[];
    } & {
        name: string;
        id: number;
        createdAt: Date;
    }>;
    update(id: number, updateGenreDto: UpdateGenreDto): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
    remove(id: number): Promise<{
        name: string;
        id: number;
        createdAt: Date;
    }>;
}
