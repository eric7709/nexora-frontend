import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "@/shared/api/productionApi";
import type { ApiError } from "@/shared/utils/apiError";

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, void>({
    mutationFn: () => notificationApi.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};
