import type { Request } from 'express';
import { Role } from '@prisma/client';
export interface AuthenticatedRequest extends Request {
    user: {
        id: number;
        email: string;
        role: Role;
    };
}
