import {
  BadRequestException,
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/authenticated-request.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CreateSpaceDto } from './dto/create-space.dto';
import { BookingsService } from './bookings.service';

function parseOptionalId(value: string | undefined, field: string) {
  if (value === undefined) return undefined;

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new BadRequestException(`${field} must be a positive integer`);
  }

  return parsed;
}

function validateOptionalDate(value: string | undefined) {
  if (
    value !== undefined &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)))
  ) {
    throw new BadRequestException('bookingDate must be a valid YYYY-MM-DD date');
  }
  return value;
}

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('spaces')
  findSpaces() {
    return this.bookingsService.findSpaces();
  }

  @Post('spaces')
  @Roles(Role.LIBRARIAN)
  createSpace(@Body() createDto: CreateSpaceDto) {
    return this.bookingsService.createSpace(createDto);
  }

  @Post()
  createBooking(
    @Req() request: AuthenticatedRequest,
    @Body() createDto: CreateBookingDto,
  ) {
    return this.bookingsService.createBooking(request.user.id, createDto);
  }

  @Get()
  @Roles(Role.LIBRARIAN)
  findAll(
    @Query('status', new ParseEnumPipe(BookingStatus, { optional: true }))
    status?: BookingStatus,
    @Query('spaceId') spaceId?: string,
    @Query('userId') userId?: string,
    @Query('bookingDate') bookingDate?: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page = 1,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit = 20,
  ) {
    if (page < 1 || limit < 1 || limit > 100) {
      throw new BadRequestException(
        'Page must be positive and limit must be between 1 and 100',
      );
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
}
