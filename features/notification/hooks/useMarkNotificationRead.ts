import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "@/shared/api/productionApi";
import type { NotificationResponse } from "../types";
import type { ApiError } from "@/shared/utils/apiError";

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();

  return useMutation<NotificationResponse, ApiError, number>({
    mutationFn: (id) => notificationApi.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};
