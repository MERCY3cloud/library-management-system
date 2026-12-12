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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BorrowRequestsController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const create_borrow_request_dto_1 = require("./dto/create-borrow-request.dto");
const update_borrow_request_status_dto_1 = require("./dto/update-borrow-request-status.dto");
const borrow_requests_service_1 = require("./borrow-requests.service");
function parseOptionalId(value, field) {
    if (value === undefined)
        return undefined;
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new common_1.BadRequestException(`${field} must be a positive integer`);
    }
    return parsed;
}
let BorrowRequestsController = class BorrowRequestsController {
    borrowRequestsService;
    constructor(borrowRequestsService) {
        this.borrowRequestsService = borrowRequestsService;
    }
    create(request, createDto) {
        return this.borrowRequestsService.create(request.user.id, createDto);
    }
    findAll(status, userId, bookId, page = 1, limit = 20) {
        if (page < 1 || limit < 1 || limit > 100) {
            throw new common_1.BadRequestException('Page must be positive and limit must be between 1 and 100');
        }
        return this.borrowRequestsService.findAll({
            status,
            userId: parseOptionalId(userId, 'userId'),
            bookId: parseOptionalId(bookId, 'bookId'),
            page,
            limit,
        });
    }
    updateStatus(id, updateDto) {
        return this.borrowRequestsService.updateStatus(id, updateDto.status);
    }
};
exports.BorrowRequestsController = BorrowRequestsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_borrow_request_dto_1.CreateBorrowRequestDto]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.Role.LIBRARIAN),
    __param(0, (0, common_1.Query)('status', new common_1.ParseEnumPipe(client_1.BorrowStatus, { optional: true }))),
    __param(1, (0, common_1.Query)('userId')),
    __param(2, (0, common_1.Query)('bookId')),
    __param(3, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(4, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, roles_decorator_1.Roles)(client_1.Role.LIBRARIAN),
    __param(0, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, update_borrow_request_status_dto_1.UpdateBorrowRequestStatusDto]),
    __metadata("design:returntype", void 0)
], BorrowRequestsController.prototype, "updateStatus", null);
exports.BorrowRequestsController = BorrowRequestsController = __decorate([
    (0, common_1.Controller)('borrow-requests'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [borrow_requests_service_1.BorrowRequestsService])
], BorrowRequestsController);
//# sourceMappingURL=borrow-requests.controller.js.map