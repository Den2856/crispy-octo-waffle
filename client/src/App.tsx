import { lazy, useLayoutEffect, useRef, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Route, Routes, useLocation } from "react-router-dom"
import Booking from "./pages/Booking"
import CompareModels from "./pages/CompareModels"
import Favorites from "./pages/Favorites"
import RequireAdmin from "./dashboard/RequireAdmin"
import RequireAuth from "./dashboard/RequireAuth"
import ForgotPassword from "./pages/auth/ForgotPassword"
import Home from "./pages/Home"
import Login from "./pages/auth/Login"
import News from "./pages/News"
import NewsArticle from "./pages/NewsArticle"
import OfferDetail from "./pages/OfferDetail"
import Offers from "./pages/Offers"
import PrivacyPolicy from "./pages/PrivacyPolicy"
import Register from "./pages/auth/Register"
import ResetPassword from "./pages/auth/ResetPassword"
import ServiceDetail from "./pages/ServiceDetail"
import Services from "./pages/Services"
import VerifyOTP from "./pages/auth/VerifyOTP"
import StaticInfoPage from "./pages/StaticInfoPage"
import VehicleDetail from "./pages/VehicleDetail"
import Vehicles from "./pages/Vehicles"
import { useCurrency } from "./context/Currency"

const DashboardApp = lazy(() => import("./dashboard/DashboardApp"))
const AdminAvailabilityBlocksPage = lazy(() => import("./dashboard/pages/AdminAvailabilityBlocksPage"))
const AdminBookingsPage = lazy(() => import("./dashboard/pages/AdminBookingsPage"))
const AdminDamageReportsPage = lazy(() => import("./dashboard/pages/AdminDamageReportsPage"))
const AdminMaintenanceRecordsPage = lazy(() => import("./dashboard/pages/AdminMaintenanceRecordsPage"))
const AdminPaymentsPage = lazy(() => import("./dashboard/pages/AdminPaymentsPage"))
const AdminPromoCodesPage = lazy(() => import("./dashboard/pages/AdminPromoCodesPage"))
const AdminSettingsPage = lazy(() => import("./dashboard/pages/AdminSettingsPage"))
const AdminUsersOverviewPage = lazy(() => import("./dashboard/pages/AdminUsersOverviewPage"))
const AdminUsersReportsPage = lazy(() => import("./dashboard/pages/AdminUsersReportsPage"))
const BookingDetailsPage = lazy(() => import("./dashboard/pages/BookingDetailsPage"))
const CalendarPage = lazy(() => import("./dashboard/pages/CalendarPage"))
const CardsPage = lazy(() => import("./dashboard/pages/CardsPage"))
const DashboardNotFoundPage = lazy(() => import("./dashboard/pages/DashboardNotFoundPage"))
const FleetStatusPage = lazy(() => import("./dashboard/pages/FleetStatusPage"))
const ProfilePage = lazy(() => import("./dashboard/pages/ProfilePage"))
const BillingPage = lazy(() => import("./dashboard/pages/BillingPage"))
const InvestmentPaybackPage = lazy(() => import("./dashboard/pages/InvestmentPaybackPage"))
const EconomicChangesPage = lazy(() => import("./dashboard/pages/EconomicChangesPage"))

function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

function ScrollManager() {
  const location = useLocation()
  const isFirstRenderRef = useRef(true)

  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }

    const hash = location.hash.replace("#", "")

    if (!hash) {
      window.scrollTo(0, 0)
      return
    }

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(decodeURIComponent(hash))?.scrollIntoView({
        behavior: "auto",
        block: "start",
      })
    })

    return () => window.cancelAnimationFrame(frameId)
  }, [location.pathname, location.search, location.hash])

  return null
}


export default function App() {
  const location = useLocation()
  useCurrency()

  return (
    <>
      <ScrollManager />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            }
          />

          <Route
            path="/cars"
            element={
              <PageTransition>
                <Vehicles />
              </PageTransition>
            }
          />

          <Route
            path="/cars/:slug"
            element={
              <PageTransition>
                <VehicleDetail />
              </PageTransition>
            }
          />

          <Route
            path="/compare"
            element={
              <PageTransition>
                <CompareModels />
              </PageTransition>
            }
          />

          <Route
            path="/favorites"
            element={
              <PageTransition>
                <Favorites />
              </PageTransition>
            }
          />

          <Route
            path="/booking"
            element={
              <PageTransition>
                <Booking />
              </PageTransition>
            }
          />

          <Route
            path="/services"
            element={
              <PageTransition>
                <Services />
              </PageTransition>
            }
          />

          <Route
            path="/services/:slug"
            element={
              <PageTransition>
                <ServiceDetail />
              </PageTransition>
            }
          />

          <Route
            path="/offers"
            element={
              <PageTransition>
                <Offers />
              </PageTransition>
            }
          />

          <Route
            path="/offers/:slug"
            element={
              <PageTransition>
                <OfferDetail />
              </PageTransition>
            }
          />

          <Route
            path="/news"
            element={
              <PageTransition>
                <News />
              </PageTransition>
            }
          />

          <Route
            path="/news/:slug"
            element={
              <PageTransition>
                <NewsArticle />
              </PageTransition>
            }
          />


          <Route
            path="/privacy-policy"
            element={
              <PageTransition>
                <PrivacyPolicy />
              </PageTransition>
            }
          />

          <Route
            path="/login"
            element={
              <PageTransition>
                <Login />
              </PageTransition>
            }
          />

          <Route
            path="/register"
            element={
              <PageTransition>
                <Register />
              </PageTransition>
            }
          />

          <Route
            path="/forgot-password"
            element={
              <PageTransition>
                <ForgotPassword />
              </PageTransition>
            }
          />

          <Route
            path="/reset-password/:token"
            element={
              <PageTransition>
                <ResetPassword />
              </PageTransition>
            }
          />
          
          <Route
            path="/verify-otp"
            element={
              <PageTransition>
                <VerifyOTP />
              </PageTransition>
            }
          />

          <Route
            path="*"
            element={
              <PageTransition>
                <StaticInfoPage
                  titleKey="vehicles.notFoundTitle"
                  descriptionKey="vehicles.notFoundDescription"
                />
              </PageTransition>
            }
          />

          <Route
            path="/dashboard"
            element={
              <PageTransition>
                  <RequireAuth>
                    <DashboardApp />
                  </RequireAuth>
              </PageTransition>
            }
          >
            <Route
              path="profile"
              element={
                <ProfilePage />
              }
            />

            <Route
              path="bookings/:bookingId"
              element={
                <BookingDetailsPage />
              }
            />

            <Route
              path="admin/bookings"
              element={
                <RequireAdmin>
                  <AdminBookingsPage />
                </RequireAdmin>
              }
            />

            <Route
              path="admin/promocodes"
              element={
                <RequireAdmin>
                  <AdminPromoCodesPage />
                </RequireAdmin>
              }
            />

            <Route
              path="calendar"
              element={
                <CalendarPage />
              }
            />

            <Route
              path="admin/settings"
              element={
                <RequireAdmin>
                  <AdminSettingsPage />
                </RequireAdmin>
              }
            />

            <Route
              path="admin/economics"
              element={
                <RequireAdmin>
                  <InvestmentPaybackPage />
                </RequireAdmin>
              }
            />

            <Route
              path="admin/economics/changes"
              element={
                <RequireAdmin>
                  <EconomicChangesPage />
                </RequireAdmin>
              }
            />

            <Route
              path="admin/users/overview"
              element={
                <RequireAdmin>
                  <AdminUsersOverviewPage />
                </RequireAdmin>
              }
            />

            <Route
              path="admin/users/reports"
              element={
                <RequireAdmin>
                  <AdminUsersReportsPage />
                </RequireAdmin>
              }
            />
            
            <Route
              path="admin/fleet"
              element={
                <RequireAdmin>
                  <FleetStatusPage />
                </RequireAdmin>
              }
            />
            <Route
              path="admin/payments"
              element={
                <RequireAdmin>
                  <AdminPaymentsPage />
                </RequireAdmin>
              }
            />
            <Route
              path="admin/availability-blocks"
              element={
                <RequireAdmin>
                  <AdminAvailabilityBlocksPage />
                </RequireAdmin>
              }
            />
            <Route
              path="admin/maintenance-records"
              element={
                <RequireAdmin>
                  <AdminMaintenanceRecordsPage />
                </RequireAdmin>
              }
            />
            <Route
              path="admin/damage-reports"
              element={
                <RequireAdmin>
                  <AdminDamageReportsPage />
                </RequireAdmin>
              }
            />
            <Route
              path="billing"
              element={
                <RequireAuth>
                  <BillingPage />
                </RequireAuth>
              }
            />
            <Route
              path="cards"
              element={
                <RequireAuth>
                  <CardsPage />
                </RequireAuth>
              }
            />

            <Route
              path="admin/*"
              element={
                <RequireAdmin>
                  <DashboardNotFoundPage
                    homePath="/dashboard/admin/users/overview"
                    homeLabel="Return to admin home"
                  />
                </RequireAdmin>
              }
            />


            <Route path="*" element={<DashboardNotFoundPage />} />
          </Route>
        </Routes>
      </AnimatePresence>
    </>
  )
}
