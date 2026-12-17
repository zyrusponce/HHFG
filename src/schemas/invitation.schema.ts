import { z } from 'zod';

export const ALLOWED_LETTER_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
] as const;

export const MAX_LETTER_BYTES = 10 * 1024 * 1024;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const PH_MOBILE_PATTERN = /^(09|\+639)\d{9}$/;

function localTodayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function isValidCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// No budget, fee, or honorarium field exists on this schema; `.strict()` rejects them.
export const invitationSchema = z
  .object({
    inviterName: z
      .string()
      .trim()
      .min(2, 'Inviter or organization name is required')
      .max(160, 'Keep the inviter name under 160 characters'),
    contactNumber: z
      .string()
      .trim()
      .regex(PH_MOBILE_PATTERN, 'Enter a valid Philippine mobile number'),
    emailOrSocial: z
      .string()
      .trim()
      .max(255, 'Keep the email or social link under 255 characters')
      .optional()
      .transform((value) => (value ? value : undefined)),
    location: z
      .string()
      .trim()
      .min(3, 'Event venue and municipality are required')
      .max(300, 'Keep the venue under 300 characters'),
    eventDate: z
      .string()
      .regex(DATE_PATTERN, 'Invalid date format (YYYY-MM-DD)')
      .refine(isValidCalendarDate, 'Invalid calendar date')
      .refine((value) => value >= localTodayIso(), 'The event date cannot be in the past'),
    startTime: z.string().regex(TIME_PATTERN, 'Invalid start time'),
    endTime: z.string().regex(TIME_PATTERN, 'Invalid end time'),
    danceType: z.enum(['CULTURAL_SHOW', 'STREET_DANCE', 'FIESTA_PARADE', 'SPECIAL_EVENT']),
    dancerPairs: z.coerce
      .number()
      .int('Enter a whole number of dancer pairs')
      .min(1, 'At least 1 dancer pair is required')
      .max(50, 'At most 50 dancer pairs are allowed'),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.endTime <= data.startTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'End time must be later than start time',
      });
    }
  });

export const invitationDecisionSchema = z
  .object({
    action: z.enum(['APPROVE', 'DECLINE', 'OVERRIDE_CONFLICT']),
    adminNote: z.string().trim().max(1000, 'Keep the admin note under 1000 characters').optional(),
  })
  .strict();

export type InvitationInput = z.infer<typeof invitationSchema>;
export type InvitationDecisionInput = z.infer<typeof invitationDecisionSchema>;
