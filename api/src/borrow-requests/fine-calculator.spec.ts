import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-06-15T00:00:00.000Z');

  it('returns zero when returned before the due date', () => {
    expect(
      calculateFine(dueDate, new Date('2026-06-14T12:00:00.000Z'), 1),
    ).toBe(0);
  });

  it('returns zero when returned on the due date', () => {
    expect(
      calculateFine(dueDate, new Date('2026-06-15T23:59:00.000Z'), 1),
    ).toBe(0);
  });

  it('charges the rate for each overdue calendar day', () => {
    expect(
      calculateFine(dueDate, new Date('2026-06-18T00:00:00.000Z'), 2.5),
    ).toBe(7.5);
  });
});
