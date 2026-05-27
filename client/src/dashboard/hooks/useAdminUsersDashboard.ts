import { useEffect, useState } from "react"
import { getAdminUsersDashboard } from "../../api/admin"
import type { AdminUsersDashboard } from "../../types/admin"

type AdminUsersDashboardState = {
  status: "loading" | "success" | "error"
  data: AdminUsersDashboard | null
  message: string
}

export function useAdminUsersDashboard() {
  const [state, setState] = useState<AdminUsersDashboardState>({
    status: "loading",
    data: null,
    message: "",
  })

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: null,
      message: "",
    })

    void getAdminUsersDashboard(controller.signal)
      .then((data) => {
        setState({
          status: "success",
          data,
          message: "",
        })
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: "error",
          data: null,
          message: error instanceof Error ? error.message : "Failed to load users dashboard.",
        })
      })

    return () => controller.abort()
  }, [])

  return state
}
