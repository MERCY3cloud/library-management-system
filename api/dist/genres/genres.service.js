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
exports.GenresService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let GenresService = class GenresService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createGenreDto) {
        const existingGenre = await this.prisma.genre.findUnique({
            where: { name: createGenreDto.name },
        });
        if (existingGenre) {
            throw new common_1.ConflictException('Genre already exists');
        }
        return this.prisma.genre.create({
            data: createGenreDto,
        });
    }
    async findAll() {
        return this.prisma.genre.findMany({
            include: {
                _count: {
                    select: { books: true },
                },
            },
        });
    }
    async findOne(id) {
        const genre = await this.prisma.genre.findUnique({
            where: { id },
            include: { books: true },
        });
        if (!genre) {
            throw new common_1.NotFoundException(`Genre with ID ${id} not found`);
        }
        return genre;
    }
    async update(id, updateGenreDto) {
        await this.findOne(id);
        if (updateGenreDto.name) {
            const existingGenre = await this.prisma.genre.findUnique({
                where: { name: updateGenreDto.name },
            });
            if (existingGenre && existingGenre.id !== id) {
                throw new common_1.ConflictException('Genre name already exists');
            }
        }
        return this.prisma.genre.update({
            where: { id },
            data: updateGenreDto,
        });
    }
    async remove(id) {
        await this.findOne(id);
        try {
            return await this.prisma.genre.delete({
                where: { id },
            });
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                (error.code === 'P2003' || error.code === 'P2014')) {
                throw new common_1.ConflictException('Cannot delete this genre because books are associated with it');
            }
            throw error;
        }
    }
};
exports.GenresService = GenresService;
exports.GenresService = GenresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GenresService);
//# sourceMappingURL=genres.service.js.map