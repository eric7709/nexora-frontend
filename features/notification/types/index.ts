// API contracts mirrored from the production-management backend DTOs.


export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  referenceType: string;
  referenceId: number;
  actionUrl: string;
  read: boolean;
  createdAt: string;
}
