import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/Auth"
import { Flex, Spinner } from "@chakra-ui/react"

export default function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { isAuthenticated, status } = useAuth()

  if (status === "loading") {
    return (
      <Flex minH="55vh" align="center" justify="center">
        <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
      </Flex>
    )
  }

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <>{children}</>
}
