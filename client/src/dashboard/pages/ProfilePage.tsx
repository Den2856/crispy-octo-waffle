import { Flex, Grid } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { getMyBookingDashboard } from "../../api/bookings"
import { useAuth } from "../../context/Auth"
import type { UserBookingDashboard } from "../../types/booking"
import { formatUsd, getLoyaltyLabel } from "../utils/loyalty"
import ProfileBanner from "../components/profile/Banner"
import General from "../components/profile/General"
import Notifications from "../components/profile/Notifications"
import Projects from "../components/profile/Projects"
import Upload from "../components/profile/Upload"
import MfaSecurityCard from "../components/profile/MfaSecurityCard"

type DashboardState = {
  status: "loading" | "success" | "error"
  data: UserBookingDashboard | null
  message: string
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [isAvatarEditorOpen, setIsAvatarEditorOpen] = useState(false)
  const [dashboardState, setDashboardState] = useState<DashboardState>({
    status: "loading",
    data: null,
    message: "",
  })

  useEffect(() => {
    const controller = new AbortController()

    setDashboardState((current) => ({
      ...current,
      status: "loading",
      message: "",
    }))

    void getMyBookingDashboard(controller.signal)
      .then((data) => {
        setDashboardState({
          status: "success",
          data,
          message: "",
        })
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setDashboardState({
          status: "error",
          data: null,
          message: error instanceof Error ? error.message : "Failed to load dashboard data.",
        })
      })

    return () => controller.abort()
  }, [])

  const dashboard = dashboardState.data
  const loyaltyLabel = getLoyaltyLabel(dashboard?.loyaltyTier ?? "none")

  return (
    <Flex pt={{ base: "10px", md: "0px", xl: "0px" }} gap="20px" direction="column">
      <Grid
        templateColumns={{
          base: "1fr",
          lg: "1fr 1.62fr",
        }}
        alignItems={{ base: "start", lg: "stretch" }}
        templateRows={{
          base: "repeat(2, 1fr)",
          lg: "1fr",
        }}
        gap={{ base: "20px", xl: "20px" }}
      >
        <ProfileBanner
          gridArea="1 / 1 / 2 / 2"
          banner="/dashboard-assets/profile/banner.png"
          avatar={user?.avatarUrl || undefined}
          name={user?.fullName || "User"}
          job={loyaltyLabel}
          isAvatarEditorOpen={isAvatarEditorOpen}
          onAvatarEditorToggle={() => { setIsAvatarEditorOpen((current) => !current) }}
          stats={[
            {
              label: "Orders",
              value: dashboard?.orderCount ?? 0,
            },
            {
              label: "Spent",
              value: formatUsd(dashboard?.totalSpentUsd ?? 0),
            },
          ]}
        />

        <General
          user={user}
          loyaltyLabel={loyaltyLabel}
          gridArea={{ base: "2 / 1 / 3 / 2", lg: "1 / 2 / 2 / 3" }}
        />
      </Grid>

      {isAvatarEditorOpen ? (
        <Upload
          mb="16px"
          minH={{ base: "auto", lg: "420px", "2xl": "365px" }}
          pb={{ base: "100px", lg: "20px" }}
          onClose={() => {
            setIsAvatarEditorOpen(false)
          }}
        />
      ) : null}

      <Notifications
        h="full"
        gridArea={{
          base: "auto",
          lg: "1 / 2 / 2 / 3",
        }}
      />

      <Grid
        mb="16px"
        templateColumns={{
          base: "1fr",
          lg: " 1fr",
        }}
        alignItems="start"
        gap={{ base: "20px", xl: "20px" }}
      >
        <Projects dashboard={dashboard} h="full" status={dashboardState.status} errorMessage={dashboardState.message} />
        <MfaSecurityCard mt="20px" />


      </Grid>
    </Flex>
  )
}
