"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSerializableTransaction = runSerializableTransaction;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
async function runSerializableTransaction(prisma, operation) {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            return await prisma.$transaction(operation, {
                isolationLevel: client_1.Prisma.TransactionIsolationLevel.Serializable,
            });
        }
        catch (error) {
            const isSerializationConflict = error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2034';
            if (!isSerializationConflict) {
                throw error;
            }
            if (attempt === maxAttempts) {
                throw new common_1.ConflictException('A concurrent change prevented this operation. Please retry.');
            }
        }
    }
    throw new Error('The serializable transaction did not complete.');
}
//# sourceMappingURL=serializable-transaction.js.map