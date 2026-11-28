import { Link, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { SiteLayout } from "./layouts/SiteLayout";
import { AppLayout } from "./layouts/AppLayout";
import { RequireAuth } from "./routes/Guards";
import { LoadingState } from "./components/ui";

const HomePage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.HomePage })));
const AboutPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.AboutPage })));
const ServicesPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.ServicesPage })));
const HowItWorksPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.HowItWorksPage })));
const PricingPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.PricingPage })));
const FaqPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.FaqPage })));
const ContactPage = lazy(() => import("./pages/PublicPages").then((pages) => ({ default: pages.ContactPage })));
const LoginPage = lazy(() => import("./pages/AuthPages").then((pages) => ({ default: pages.LoginPage })));
const RegisterPage = lazy(() => import("./pages/AuthPages").then((pages) => ({ default: pages.RegisterPage })));
const OverviewPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.OverviewPage })));
const BookingsPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.BookingsPage })));
const NewBookingPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.NewBookingPage })));
const BookingDetailPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.BookingDetailPage })));
const CompanionRequestsPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.CompanionRequestsPage })));
const CompanionSetupPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.CompanionSetupPage })));
const AdminCompanionsPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.AdminCompanionsPage })));
const AdminPricingPage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.AdminPricingPage })));
const ProfilePage = lazy(() => import("./pages/DashboardPages").then((pages) => ({ default: pages.ProfilePage })));

function NotFound() {
  return <div className="mx-auto max-w-xl px-5 py-28 text-center"><p className="text-sm font-bold uppercase tracking-[.18em] text-forest">404 · Page not found</p><h1 className="mt-4 text-3xl font-semibold">This page isn’t here.</h1><p className="mt-3 text-sm text-muted">The link may have changed, or the page may not exist.</p><Link to="/" className="mt-6 inline-flex rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white">Back to StartoCare</Link></div>;
}

export default function App() {
  return <Suspense fallback={<LoadingState />}><Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<HomePage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="services" element={<ServicesPage />} />
      <Route path="how-it-works" element={<HowItWorksPage />} />
      <Route path="pricing" element={<PricingPage />} />
      <Route path="faq" element={<FaqPage />} />
      <Route path="contact" element={<ContactPage />} />
    </Route>
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<RegisterPage />} />
    <Route element={<RequireAuth />}>
      <Route path="app" element={<AppLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="bookings/:bookingId" element={<BookingDetailPage />} />
        <Route element={<RequireAuth roles={["FAMILY", "ADMIN"]} />}>
          <Route path="bookings" element={<BookingsPage />} />
        </Route>
        <Route element={<RequireAuth roles={["FAMILY"]} />}>
          <Route path="bookings/new" element={<NewBookingPage />} />
        </Route>
        <Route element={<RequireAuth roles={["COMPANION"]} />}>
          <Route path="requests" element={<CompanionRequestsPage />} />
          <Route path="companion" element={<CompanionSetupPage />} />
        </Route>
        <Route element={<RequireAuth roles={["ADMIN"]} />}>
          <Route path="admin/companions" element={<AdminCompanionsPage />} />
          <Route path="admin/pricing" element={<AdminPricingPage />} />
        </Route>
      </Route>
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense>;
}
