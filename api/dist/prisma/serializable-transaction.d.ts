import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';
export declare function runSerializableTransaction<T>(prisma: PrismaService, operation: (transaction: Prisma.TransactionClient) => Promise<T>): Promise<T>;
