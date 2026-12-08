"use client";
import { useQuery } from "@tanstack/react-query";
import { novya } from "./novya";

type StaffContext = { role: string; scope: string; environment: string; permissions?: string[] };

/**
 * The signed-in staff member's permissions (from /novya/context), for hiding actions the role cannot
 * perform. The server still enforces every permission; until the context loads nothing is hidden.
 */
export function useCan() {
  const context = useQuery({ queryKey: ["novya", "context"], queryFn: () => novya.get<StaffContext>("/context"), staleTime: 60000 });
  const permissions = context.data?.data?.permissions;
  const have = new Set(permissions ?? []);
  return (permission: string) => !permissions || have.has("*") || have.has(permission) || have.has(`${permission.split(".")[0]}.*`);
}

/** The permission the backend requires to change records behind a resource endpoint. */
export function writePermission(endpoint: string) {
  const [, domain, section] = endpoint.split("/");
  if (domain === "team" && section === "roles") return "team.access";
  return `${domain}.write`;
}
