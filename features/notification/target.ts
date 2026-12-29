import { canVisit } from '@/features/auth/access';
import type { StaffRole } from '@/features/enums/types';
import type { NotificationResponse } from './types';

/** The pages that deal with a notification, most specific first. */
function candidates({ title, message, referenceType, referenceId }: NotificationResponse): string[] {
  if (referenceType === 'FUND_REQUEST') return ['/fund-requests'];
  if (referenceType === 'INSIGHT') return ['/insights'];
  if (!referenceId) return [];
  if (referenceType === 'BATCH') return [`/batches/${referenceId}`];
  // Operations cannot open work orders; they create the batches from the Batches page.
  if (referenceType === 'WORK_ORDER') return [`/work-orders/${referenceId}`, '/batches'];

  // BOM, purchase and delivery notifications carry their own record's id,
  // but the pages are per order, so the order number comes from the message.
  const order = referenceType === 'PRODUCTION_ORDER' ? referenceId : Number(/order (\d+)/i.exec(message)?.[1]);
  if (!order) return [];
  if (referenceType === 'BOM') return [`/bom/${order}`, `/orders/${order}`];
  if (referenceType === 'PURCHASE') return [`/materials/${order}`];
  if (referenceType === 'DELIVERY') return [`/orders/${order}`];

  const about = `${title} ${message}`.toLowerCase();
  if (about.includes('additional materials requested') || about.includes('bom sent to accountant')) {
    return [`/funds/${order}`, `/orders/${order}`];
  }
  if (about.includes('additional materials funded') || about.includes('payment disbursed')) return [`/materials/${order}`];
  if (about.includes('additional materials answered')) return [`/bom/${order}`];
  if (about.includes('materials purchased') || about.includes('material purchased')) return [`/productions/${order}`];
  return [`/orders/${order}`, `/bom/${order}`, `/productions/${order}`];
}

/** Where clicking a notification should go for this role, or null if there is no page for it. */
export const notificationPath = (n: NotificationResponse, role: StaffRole) =>
  candidates(n).find((path) => canVisit(role, path)) ?? null;
