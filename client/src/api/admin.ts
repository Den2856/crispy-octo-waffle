import type { AdminUsersDashboard } from "../types/admin"
import { requestJson } from "./request"

export function getAdminUsersDashboard(signal?: AbortSignal) {
  return requestJson<AdminUsersDashboard>("/api/auth/admin/users/dashboard", {
    method: "GET",
    signal,
  })
}
