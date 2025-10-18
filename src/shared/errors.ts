export const ERRORS = {
  SHOP: {
    NOT_FOUND: 'Shop not found',
    ALREADY_EXISTS: 'Shop already exist',
    DOES_NOT_EXIST: 'Shop does not exist',
  },
  SETTINGS: {
    NOT_FOUND: 'Settings not found',
  },
  PAYMENT: {
    NOT_FOUND: 'No payments found',
    AMOUNT_LESS_THAN_FIXED_COMMISSION: 'Amount is less than fixed commission',
    ERROR_SETTING: 'Error setting payment',
    ERROR_PROCESSING: 'Error processing payments',
    ERROR_PROCESSING_SINGLE: 'Error processing payment',
  },
  PAYOUT: {
    NO_COMPLETED_PAYMENTS: 'No completed payments found for this shop',
    ERROR_PROCESSING: 'Error processing payout',
  },
  VALIDATION: {
    AMOUNT_MUST_BE_INTEGER: 'Amount must be an integer',
    FIXED_COMMISSION_MUST_BE_INTEGER: 'Fixed Commission A must be an integer',
    COMMISSION_RATE_RANGE: 'Commission rate must be between 0 and 1',
    BLOCK_RATE_RANGE: 'Block rate must be between 0 and 1',
    FIXED_COMMISSION_LESS_THAN_AMOUNT:
      'Fixed Commission A must be less than amount',
    AMOUNT_LESS_THAN_SYSTEM_FEE: 'Amount is less than system fee',
    INVALID_STATUS: 'Invalid status',
  },
} as const;
