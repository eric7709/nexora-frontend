import { useQuery } from "@tanstack/react-query";
import { notificationApi } from "@/shared/api/productionApi";
import type { SpringPage } from "@/features/common/types";
import type { NotificationResponse } from "../types";
import type { ApiError } from "@/shared/utils/apiError";

export const useNotifications = (page = 0, limit = 20) =>
  useQuery<SpringPage<NotificationResponse>, ApiError>({
    queryKey: ["notifications", page, limit],
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    queryFn: () => notificationApi.list({ page, limit }),
  });
