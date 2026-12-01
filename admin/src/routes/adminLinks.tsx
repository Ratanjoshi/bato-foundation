import UserProfile from "@/pages/UserProfile";
import Access from "@/pages/Access";
import EditAccess from "@/pages/Access/EditAccess";
import Dashboard from "@/pages/Dashboard";
import Media from "@/pages/Media";
import MediaImages from "@/pages/Media/mediaImages";
import Roles from "@/pages/Roles";
import Users from "@/pages/Users";
import Department from "@/pages/Department";
import AddEditDepartment from "@/pages/Department/AddEditDepartment";
import Interview from "@/pages/Interview";
import AddEditInterview from "@/pages/Interview/AddEditInterview";
import ApproveRequest from "@/pages/ApproveRequest";
import Seo from "@/pages/Seo";
import Settings from "@/pages/Settings";
import QNA from "@/pages/qna";
import Sort from "@/pages/qna/sort";
import EmailTemplate from "@/pages/EmailTemplate";
import AddEditEmailTemplate from "@/pages/EmailTemplate/AddEditEmailTemplate";
import EmailSmtp from "@/pages/EmailSmtp";
import ActiveEmailTemplate from "@/pages/ActiveEmailTemplate";
import Service from "@/pages/Service";
import Technology from "@/pages/Technology";
import AddEditService from "@/pages/Service/AddEditService";
import AddEditPortfolio from "@/pages/Portfolio/AddEditPortfolio";
import Portfolio from "@/pages/Portfolio";
import AddEditTechnology from "@/pages/Technology/AddEditTechnology";
import Testimonial from "@/pages/Testimonial";
import AddEditTestimonial from "@/pages/Testimonial/AddEditTestimonial";
import Banner from "@/pages/Banner";
import AddEditBanner from "@/pages/Banner/AddEditBanner";
import Pages from "@/pages/Pages";
import AddEditPages from "@/pages/Pages/AddEditPages";
import BlogCategory from "@/pages/BlogCategory";
import AddEditBlogCategory from "@/pages/BlogCategory/AddEditBlog";
import Blog from "@/pages/Blog";
import AddEditBlog from "@/pages/Blog/AddEditBlog";
import Contact from "@/pages/Contact";
import Subscribers from "@/pages/Subscribers";
import CareerCategory from "@/pages/CareerCategory";
import AddEditCareerCategory from "@/pages/CareerCategory/AddEditCareerCategory";
import Career from "@/pages/Career";
import AddEditCareer from "@/pages/Career/AddEditCareer";
import Applicant from "@/pages/Applicant";
import BatoProgramList from "@/pages/BatoProgram";
import AddEditBatoProgram from "@/pages/BatoProgram/AddEditBatoProgram";
import BesidesProgramList from "@/pages/BesidesProgram";
import AddEditBesidesProgram from "@/pages/BesidesProgram/AddEditBesidesProgram";
import UltimateDream from "@/pages/UltimateDream";
import WhatWeDoList from "@/pages/WhatWeDo";
import WhatWeDoForm from "@/pages/WhatWeDo/WhatWeDoForm";
import AboutPreview from "@/pages/AboutPreview";
import Partners from "@/pages/Partners";

// ✅ Import your new admin page
import FormationAdmin from "@/pages/About/Formation";
import LeadershipList from "@/pages/Leadership/LeadershipList"; // ✅ New
import AddEditLeadership from "@/pages/Leadership/AddEditLeadership"; // ✅ New
import DirectorMessageAdmin from "@/pages/DirectorMessage"; // ✅ NEW

// ✅ Import Timeline Admin Pages
import TimelineList from "@/pages/Timeline";
import AddEditTimeline from "@/pages/Timeline/AddEditTimeline";

import GalleryList from "@/pages/Gallery";
import AddEditGallery from "@/pages/Gallery/AddEditGallery";
/**
 * ⚠️ IMPORTANT:
 * paths must NOT start with "/" — routes.tsx prepends "/admin/" to each one.
 */
import DonationWhyList from "@/pages/DonationWhy";
import AddEditDonationWhy from "@/pages/DonationWhy/AddEditDonationWhy";
import DonationList from "@/pages/DonationManagement/DonationList";
import DonationDetails from "@/pages/DonationManagement/DonationDetails";
import AddEditPartner from "@/pages/Partners/AddEditPartner";
export const adminLinks = [
  { path: "dashboard", element: <Dashboard /> },
  { path: "auth/list", element: <Users /> },
  { path: "approve-request", element: <ApproveRequest /> },
  { path: "roles/list", element: <Roles /> },
  { path: "access", element: <Access /> },
  { path: "access/:id", element: <EditAccess /> },
  { path: "media-category/list", element: <Media /> },
  { path: "media/:id", element: <MediaImages /> },
  { path: "profile", element: <UserProfile /> },
  { path: "department/list", element: <Department /> },
  { path: "department", element: <AddEditDepartment /> },
  { path: "department/:id", element: <AddEditDepartment /> },
  { path: "employee/list", element: <Interview /> },
  { path: "employee", element: <AddEditInterview /> },
  { path: "employee/:id", element: <AddEditInterview /> },
  { path: "seo/list", element: <Seo /> },
  { path: "settings/list", element: <Settings /> },
  { path: "faq/list", element: <QNA /> },
  { path: "faq/sort", element: <Sort /> },
  { path: "email-template/list", element: <EmailTemplate /> },
  { path: "email-template/add", element: <AddEditEmailTemplate /> },
  { path: "email-template/:id", element: <AddEditEmailTemplate /> },
  { path: "smtp", element: <EmailSmtp /> },
  { path: "active-email-template", element: <ActiveEmailTemplate /> },
  { path: "service/list", element: <Service /> },
  { path: "service", element: <AddEditService /> },
  { path: "service/:id", element: <AddEditService /> },
  { path: "portfolio/list", element: <Portfolio /> },
  { path: "portfolio", element: <AddEditPortfolio /> },
  { path: "portfolio/:id", element: <AddEditPortfolio /> },
  { path: "technology/list", element: <Technology /> },
  { path: "technology", element: <AddEditTechnology /> },
  { path: "technology/:id", element: <AddEditTechnology /> },
  { path: "testimonial/list", element: <Testimonial /> },
  { path: "testimonial", element: <AddEditTestimonial /> },
  { path: "testimonial/:id", element: <AddEditTestimonial /> },
  { path: "banner/list", element: <Banner /> },
  { path: "banner", element: <AddEditBanner /> },
  { path: "banner/:id", element: <AddEditBanner /> },
  { path: "pages/list", element: <Pages /> },
  { path: "pages", element: <AddEditPages /> },
  { path: "pages/:id", element: <AddEditPages /> },
  { path: "blog-category/list", element: <BlogCategory /> },
  { path: "blog-category", element: <AddEditBlogCategory /> },
  { path: "blog-category/:id", element: <AddEditBlogCategory /> },
  { path: "blog/list", element: <Blog /> },
  { path: "blog", element: <AddEditBlog /> },
  { path: "blog/:id", element: <AddEditBlog /> },
  { path: "contact", element: <Contact /> },
  { path: "subscriber", element: <Subscribers /> },
  { path: "career-category/list", element: <CareerCategory /> },
  { path: "career-category", element: <AddEditCareerCategory /> },
  { path: "career-category/:id", element: <AddEditCareerCategory /> },
  { path: "career/list", element: <Career /> },
  { path: "career", element: <AddEditCareer /> },
  { path: "career/:id", element: <AddEditCareer /> },
  { path: "applicant/list", element: <Applicant /> },
  { path: "bato-program/list", element: <BatoProgramList /> },
  { path: "bato-program", element: <AddEditBatoProgram /> },
  { path: "bato-program/:id", element: <AddEditBatoProgram /> },
  { path: "besides-program/list", element: <BesidesProgramList /> },
  { path: "besides-program", element: <AddEditBesidesProgram /> },
  { path: "besides-program/:id", element: <AddEditBesidesProgram /> },
  { path: "ultimate-dream", element: <UltimateDream /> },

  // ✅ BATO Home
  { path: "bato-home/about-preview", element: <AboutPreview /> },
  { path: "bato-home/partners", element: <Partners /> },
  { path: "bato-home/partners/add", element: <AddEditPartner /> },
  { path: "bato-home/partners/:id", element: <AddEditPartner /> },
  // ✅ What We Do
  { path: "what-we-do/list", element: <WhatWeDoList /> },
  { path: "what-we-do", element: <WhatWeDoForm /> },
  { path: "what-we-do/:id", element: <WhatWeDoForm /> },

  // ✅ NEW ABOUT FORMATION ROUTE (Matches the /admin/ prefix)
  { path: "about/formation", element: <FormationAdmin /> },
  { path: "about/leadership", element: <LeadershipList /> }, // ✅ Added
  { path: "about/leadership/add", element: <AddEditLeadership /> }, // ✅ Added
  { path: "about/leadership/:id", element: <AddEditLeadership /> }, // ✅ Added

  // ✅ NEW: Director Message Route
  { path: "about/director-message", element: <DirectorMessageAdmin /> },

  // ✅ NEW: Timeline Routes (Inside About)
  { path: "about/timeline/list", element: <TimelineList /> },
  { path: "about/timeline", element: <AddEditTimeline /> },
  { path: "about/timeline/:id", element: <AddEditTimeline /> },

  { path: "gallery/list", element: <GalleryList /> },
  { path: "gallery", element: <AddEditGallery /> },
  { path: "gallery/:id", element: <AddEditGallery /> },

  // Donation Why Admin
  { path: "donation-why/list", element: <DonationWhyList /> },
  { path: "donation-why", element: <AddEditDonationWhy /> },
  { path: "donation-why/:id", element: <AddEditDonationWhy /> },

  // ==========================================
  // Donation Management Routes
  // ==========================================

  {
    path: "donation-management",
    element: <DonationList />,
  },
  {
    path: "donation-management/:id",
    element: <DonationDetails />,
  },
];
