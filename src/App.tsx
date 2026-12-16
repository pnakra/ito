import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Analytics } from "@vercel/analytics/react";
import Index from "./pages/Index";
import CheckIn from "./pages/CheckIn";
import About from "./pages/About";
import Resources from "./pages/Resources";
import Demo from "./pages/Demo";
import ReleaseNotes from "./pages/ReleaseNotes";
import Privacy from "./pages/Privacy";
import Blog from "./pages/Blog";
import BlogArticle from "./pages/BlogArticle";
import NotFound from "./pages/NotFound";
import AdminEvals from "./pages/AdminEvals";
import AdminEvalsProduction from "./pages/AdminEvalsProduction";
import AdminEvalsGrowth from "./pages/AdminEvalsGrowth";
import Embed from "./pages/Embed";
import SeeHowItoResponds from "./pages/SeeHowItoResponds";
import Go from "./pages/Go";
import Misread from "./pages/Misread";
import AdminAuthGate from "@/components/evals/AdminAuthGate";
import AdminSessions from "./pages/AdminSessions";
import Footer from "./components/Footer";
import Partners from "./pages/Partners";
import PartnerKit from "./pages/PartnerKit";
import PartnerKitAdmin from "./pages/PartnerKitAdmin";
import WitnessGuide from "./pages/witness/WitnessGuide";
import WitnessPractice from "./pages/witness/WitnessPractice";
import WitnessReport from "./pages/witness/WitnessReport";
import WitnessTip from "./pages/witness/WitnessTip";
import BystanderBeta from "./pages/BystanderBeta";
import BystanderFeedback from "./pages/BystanderFeedback";
import Practice from "./pages/Practice";
import BystanderWebinar from "./pages/BystanderWebinar";
import KnowTheLaw from "./pages/KnowTheLaw";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="flex flex-col min-h-screen">
            <Routes>
              <Route path="/" element={<Navigate to="/welcome" replace />} />
              <Route path="/welcome" element={<Index />} />
              <Route path="/check-in" element={<CheckIn />} />
              <Route path="/chat" element={<CheckIn />} />
              <Route path="/about" element={<About />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/demo" element={<AdminAuthGate>{() => <Demo />}</AdminAuthGate>} />
              <Route path="/release-notes" element={<ReleaseNotes />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogArticle />} />
              <Route path="/admin/evals" element={<AdminEvals />} />
              <Route path="/admin/evals/production" element={<AdminEvalsProduction />} />
              <Route path="/admin/evals/growth" element={<AdminEvalsGrowth />} />
              <Route path="/evals/production" element={<Navigate to="/admin/evals/production" replace />} />

              <Route path="/admin/evals/sessions" element={<AdminSessions />} />
              <Route path="/admin/evals/sessions/:sessionId" element={<AdminSessions />} />
              <Route path="/sessions" element={<Navigate to="/admin/evals/sessions" replace />} />
              <Route path="/sessions/:sessionId" element={<Navigate to="/admin/evals/sessions" replace />} />
              <Route path="/embed" element={<AdminAuthGate>{() => <Embed />}</AdminAuthGate>} />
              <Route path="/preview" element={<SeeHowItoResponds />} />
              <Route path="/see-how-ito-responds" element={<Navigate to="/preview" replace />} />
              <Route path="/go" element={<Go />} />
              <Route path="/misread" element={<Misread />} />
              <Route path="/witness" element={<Navigate to="/bystanderbeta" replace />} />
              <Route path="/witness/guide/:slug" element={<WitnessGuide />} />
              <Route path="/witness/practice" element={<WitnessPractice />} />
              <Route path="/witness/report" element={<WitnessReport />} />
              <Route path="/witness/tip" element={<WitnessTip />} />
              <Route path="/bystanderbeta" element={<BystanderBeta />} />
              <Route path="/bystanderbeta/feedback" element={<BystanderFeedback />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/partner-kit" element={<PartnerKit />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/partner-kit/admin" element={<PartnerKitAdmin />} />
              <Route path="/webinar" element={<BystanderWebinar />} />
              <Route path="/know-the-law" element={<KnowTheLaw />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Footer />
          </div>
        </BrowserRouter>
        <Analytics />
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
