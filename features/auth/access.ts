import type { StaffRole } from "@/features/enums/types";

/** Who may do what. MD may always do everything. The backend enforces the same rules. */
const ACTIONS = {
  createOrder: ["OPERATIONS", "SALES"],
  rejectOrder: ["OPERATIONS"],
  manageWorkOrder: [],
  createBatch: ["OPERATIONS"],
  cancelBatch: ["OPERATIONS"],
  runProduction: ["PRODUCTION_MANAGER", "FACTORY"],
  manageBom: ["PRODUCTION_MANAGER"],
  buyMaterials: ["PROCUREMENT"],
  releaseFunds: ["ACCOUNTANT"],
  recordPayment: ["ACCOUNTANT", "OPERATIONS"],
  manageCatalog: ["OPERATIONS"],
  manageCustomers: ["OPERATIONS", "SALES"],
} satisfies Record<string, StaffRole[]>;

export type Action = keyof typeof ACTIONS;

export const can = (role: StaffRole | undefined, action: Action) =>
  !!role && (role === "MD" || (ACTIONS[action] as StaffRole[]).includes(role));

/** First match wins, so put the narrower path first. A path not listed is MD only. */
const PAGES: [RegExp, StaffRole[]][] = [
  [/^\/fund-requests/, ["OPERATIONS", "SALES", "PRODUCTION_MANAGER", "FACTORY", "ACCOUNTANT", "PROCUREMENT", "DELIVERY"]],
  [/^\/(dashboard|statistics)/, ["OPERATIONS"]],
  [/^\/orders\/new/, ["OPERATIONS", "SALES"]],
  [/^\/orders/, ["OPERATIONS", "SALES", "ACCOUNTANT"]],
  [/^\/payments\/\d+/, ["ACCOUNTANT", "OPERATIONS"]],
  [/^\/payments/, ["ACCOUNTANT", "OPERATIONS"]],
  [/^\/products/, ["OPERATIONS", "SALES"]],
  [/^\/(categories|companies)/, ["OPERATIONS"]],
  [/^\/customers/, ["OPERATIONS", "SALES"]],
  [/^\/work-orders/, ["PRODUCTION_MANAGER"]],
  [/^\/(productions|batches)/, ["OPERATIONS", "PRODUCTION_MANAGER", "FACTORY"]],
  [/^\/bom/, ["PRODUCTION_MANAGER"]],
  [/^\/funds/, ["ACCOUNTANT"]],
  [/^\/material-prices/, ["PRODUCTION_MANAGER"]],
  [/^\/materials/, ["PROCUREMENT", "PRODUCTION_MANAGER"]],
];

export const canVisit = (role: StaffRole, path: string) =>
  role === "MD" || !!PAGES.find(([pattern]) => pattern.test(path))?.[1].includes(role);

const HOME: Record<StaffRole, string> = {
  MD: "/dashboard",
  OPERATIONS: "/dashboard",
  SALES: "/orders",
  PRODUCTION_MANAGER: "/bom",
  FACTORY: "/productions",
  ACCOUNTANT: "/payments",
  PROCUREMENT: "/materials",
  DELIVERY: "/fund-requests", // no delivery pages yet
};

export const homeFor = (role: StaffRole) => HOME[role];
