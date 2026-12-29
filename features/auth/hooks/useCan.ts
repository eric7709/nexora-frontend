import { can, type Action } from "../access";
import { useCurrentStaff } from "./useCurrentStaff";

export const useCan = () => {
  const role = useCurrentStaff().data?.role;
  return (action: Action) => can(role, action);
};
