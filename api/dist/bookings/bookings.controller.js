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
exports.BookingsController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const create_booking_dto_1 = require("./dto/create-booking.dto");
const create_space_dto_1 = require("./dto/create-space.dto");
const bookings_service_1 = require("./bookings.service");
function parseOptionalId(value, field) {
    if (value === undefined)
        return undefined;
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new common_1.BadRequestException(`${field} must be a positive integer`);
    }
    return parsed;
}
function validateOptionalDate(value) {
    if (value !== undefined &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)))) {
        throw new common_1.BadRequestException('bookingDate must be a valid YYYY-MM-DD date');
    }
    return value;
}
let BookingsController = class BookingsController {
    bookingsService;
    constructor(bookingsService) {
        this.bookingsService = bookingsService;
    }
    findSpaces() {
        return this.bookingsService.findSpaces();
    }
    createSpace(createDto) {
        return this.bookingsService.createSpace(createDto);
    }
    createBooking(request, createDto) {
        return this.bookingsService.createBooking(request.user.id, createDto);
    }
    findAll(status, spaceId, userId, bookingDate, page = 1, limit = 20) {
        if (page < 1 || limit < 1 || limit > 100) {
            throw new common_1.BadRequestException('Page must be positive and limit must be between 1 and 100');
        }
        return this.bookingsService.findAll({
            status,
            spaceId: parseOptionalId(spaceId, 'spaceId'),
            userId: parseOptionalId(userId, 'userId'),
            bookingDate: validateOptionalDate(bookingDate),
            page,
            limit,
        });
    }
};
exports.BookingsController = BookingsController;
__decorate([
    (0, common_1.Get)('spaces'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], BookingsController.prototype, "findSpaces", null);
__decorate([
    (0, common_1.Post)('spaces'),
    (0, roles_decorator_1.Roles)(client_1.Role.LIBRARIAN),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_space_dto_1.CreateSpaceDto]),
    __metadata("design:returntype", void 0)
], BookingsController.prototype, "createSpace", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_booking_dto_1.CreateBookingDto]),
    __metadata("design:returntype", void 0)
], BookingsController.prototype, "createBooking", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.Role.LIBRARIAN),
    __param(0, (0, common_1.Query)('status', new common_1.ParseEnumPipe(client_1.BookingStatus, { optional: true }))),
    __param(1, (0, common_1.Query)('spaceId')),
    __param(2, (0, common_1.Query)('userId')),
    __param(3, (0, common_1.Query)('bookingDate')),
    __param(4, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(5, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, Object, Object]),
    __metadata("design:returntype", void 0)
], BookingsController.prototype, "findAll", null);
exports.BookingsController = BookingsController = __decorate([
    (0, common_1.Controller)('bookings'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [bookings_service_1.BookingsService])
], BookingsController);
//# sourceMappingURL=bookings.controller.js.map