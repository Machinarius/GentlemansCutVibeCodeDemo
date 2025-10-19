export class BookingTooSoonError extends Error {
  constructor(public earliestTime: Date) {
    super('Booking must be at least 2 hours in advance');
    this.name = 'BookingTooSoonError';
  }
}

export class SlotNotAvailableError extends Error {
  constructor(public requestedTime: Date, public barberId: string) {
    super('Requested time slot is not available');
    this.name = 'SlotNotAvailableError';
  }
}

export class PaymentFailedError extends Error {
  constructor(public reason?: string) {
    super('Payment processing failed');
    this.name = 'PaymentFailedError';
  }
}
