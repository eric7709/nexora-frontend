import { useQuery } from "@tanstack/react-query";
import { notificationApi } from "@/shared/api/productionApi";
import type { ApiError } from "@/shared/utils/apiError";

export const useUnreadNotificationCount = () =>
  useQuery<number, ApiError>({
    queryKey: ["notifications", "unread-count"],
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    queryFn: () => notificationApi.unreadCount(),
  });
