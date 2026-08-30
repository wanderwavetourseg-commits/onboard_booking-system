import { Routes, Route } from 'react-router-dom'
import { useLocale } from './i18n/LocaleContext.jsx'
import { InquiryProvider } from './context/InquiryContext.jsx'
import { AdminAuthProvider } from './context/AdminAuthContext.jsx'
import Header from './components/layout/Header.jsx'
import Footer from './components/layout/Footer.jsx'
import FloatingWhatsApp from './components/layout/FloatingWhatsApp.jsx'
import Hero from './components/sections/Hero.jsx'
import Destinations from './components/sections/Destinations.jsx'
import Services from './components/sections/Services.jsx'
import Experiences from './components/sections/Experiences.jsx'
import WhyOnboard from './components/sections/WhyOnboard.jsx'
import HowItWorks from './components/sections/HowItWorks.jsx'
import Packages from './components/sections/Packages.jsx'
import Testimonials from './components/sections/Testimonials.jsx'
import InstagramGallery from './components/sections/InstagramGallery.jsx'
import ConversionCTA from './components/sections/ConversionCTA.jsx'
import InquiryForm from './components/InquiryForm.jsx'
import StructuredData from './components/Seo/StructuredData.jsx'

import AllPackages from './pages/AllPackages.jsx'
import PackageDetail from './pages/PackageDetail.jsx'
import BookingPage from './pages/Booking.jsx'
import BookingSuccess from './pages/BookingSuccess.jsx'
import BookingCancelled from './pages/BookingCancelled.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminVerify from './pages/admin/AdminVerify.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminPackages from './pages/admin/AdminPackages.jsx'
import AdminPackageEdit from './pages/admin/AdminPackageEdit.jsx'
import AdminBookings from './pages/admin/AdminBookings.jsx'

function LandingPage() {
  const { t } = useLocale()
  return (
    <InquiryProvider>
      <StructuredData />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-navy-900 focus:px-4 focus:py-2 focus:text-cream-50"
      >
        {t('a11y.skipToContent')}
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Destinations />
        <Services />
        <Experiences />
        <WhyOnboard />
        <HowItWorks />
        <Packages />
        <Testimonials />
        <InstagramGallery />
        <ConversionCTA />
        <div id="contact-anchor" />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <InquiryForm />
    </InquiryProvider>
  )
}

export default function App() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/packages" element={<AllPackages />} />
        <Route path="/packages/:slug" element={<PackageDetail />} />
        <Route path="/booking/:packageId" element={<BookingPage />} />
        <Route path="/booking/success" element={<BookingSuccess />} />
        <Route path="/booking/cancelled" element={<BookingCancelled />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/verify" element={<AdminVerify />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/packages" element={<AdminPackages />} />
        <Route path="/admin/packages/new" element={<AdminPackageEdit />} />
        <Route path="/admin/packages/:id/edit" element={<AdminPackageEdit />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </AdminAuthProvider>
  )
}