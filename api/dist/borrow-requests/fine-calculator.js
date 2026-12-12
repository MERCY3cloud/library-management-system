"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateFine = calculateFine;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
function utcCalendarDay(date) {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
        throw new TypeError('Fine calculation requires valid dates.');
    }
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}
function calculateFine(dueDate, returnDate, ratePerDay) {
    if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
        throw new RangeError('The daily fine rate must be a non-negative number.');
    }
    const overdueDays = Math.max(0, Math.floor((utcCalendarDay(returnDate) - utcCalendarDay(dueDate)) /
        MILLISECONDS_PER_DAY));
    return Math.round(overdueDays * ratePerDay * 100) / 100;
}
//# sourceMappingURL=fine-calculator.js.map