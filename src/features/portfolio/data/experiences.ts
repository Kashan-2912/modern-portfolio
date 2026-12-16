import type { Experience } from "../types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "weroast-design",
    companyName: "weroast.design",
    companyLogo: "/experience-logo/weroast-logo.png",
    companyWebsite: "https://weroast.design/",
    positions: [
      {
        id: "1",
        title: "Full Stack AI/ML Developer",
        employmentPeriod: {
          start: "May 2026",
          end: "Oct 2026",
        },
        employmentType: "Full-time · Remote (6 mos)",
        icon: "code",
        description: `- Shipped [Clarity](https://clarityrcm.com/) to production, owning design-to-deploy end to end with a modern full-stack AI/ML architecture.
- Built the [Clarity microsite](https://microsite-rcm.vercel.app/), a lighter version designed for fast product adoption.
- Handled technical SEO setup, DNS propagations, and event tracking across analytics tools.`,
        skills: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "AI/ML",
          "SEO",
          "DNS",
          "Analytics",
        ],
        isExpanded: true,
      },
    ],
  },
  {
    id: "svype",
    companyName: "Svype",
    companyLogo: "/experience-logo/svype-logo.png",
    companyWebsite: "https://www.svype.net/",
    positions: [
      {
        id: "1",
        title: "Junior Software Engineer",
        employmentPeriod: {
          start: "08.2025",
          end: "09.2025",
        },
        employmentType: "Full-time",
        icon: "code",
        description: `- Improved site speed by 36% revamping [Serene Heights Nathia Gali](https://sereneheightsnathiagali.com/) using Next.js, Tailwind CSS, and Framer Motion.
- Built [Serene Heights Lahore](https://sereneheightslahore.com/) from scratch from Figma designs and set up email workflows with Nodemailer.
- Engineered production features with Next.js, React, Node.js, Python, AI Agents, n8n, RAG, and LLMs.`,
        skills: [
          "Next.js",
          "React",
          "Node.js",
          "Python",
          "Nodemailer",
          "AI Agents",
          "n8n",
          "RAG",
          "LLMs",
        ],
        isExpanded: true,
      },
    ],
  },
  {
    id: "sybrid",
    companyName: "Sybrid Private Limited",
    companyLogo: "/experience-logo/sybrid-logo.png",
    companyWebsite: "https://sybrid.com/",
    positions: [
      {
        id: "1",
        title: "Full Stack Intern",
        employmentPeriod: {
          start: "06.2025",
          end: "08.2025",
        },
        employmentType: "Internship",
        icon: "code",
        description: `- Built the [Kissan360](https://kissan360.vercel.app/) frontend pixel-perfect from Figma (React, Mantine UI, Redux, Formik, Yup).
- Delivered responsive Buy and Sell screens tailored for mobile and desktop viewports and integrated REST APIs with the NestJS backend team.`,
        skills: [
          "React",
          "Mantine UI",
          "Formik",
          "Yup",
          "Redux",
          "NestJS",
          "REST APIs",
        ],
      },
    ],
  },
  {
    id: "devsinz",
    companyName: "Devsinz",
    companyWebsite:
      "https://www.linkedin.com/company/devsinz-intern-connect",
    positions: [
      {
        id: "1",
        title: "Frontend Web Developer Intern",
        employmentPeriod: {
          start: "07.2024",
          end: "08.2024",
        },
        employmentType: "Internship",
        icon: "code",
        description: `- Delivered the [Learnify](https://learnify-skillup.netlify.app/) e-learning platform (React, Firebase) with authentication, courses, quizzes, and certificates.
- Built responsive course discovery, progress tracking, and instructor analytics flows.`,
        skills: [
          "React",
          "Firebase",
          "Tailwind CSS",
          "REST APIs",
        ],
      },
    ],
  },
  {
    id: "freelance",
    companyName: "Freelance",
    companyLogo: "/experience-logo/upwork-logo.png",
    positions: [
      {
        id: "2",
        title: "Full Stack Web Developer",
        employmentPeriod: {
          start: "2024",
        },
        employmentType: "Part-time",
        icon: "code",
        description: `- Built production freelance projects on Upwork using Next.js + Spline, interactive Kanban boards, Firebase, and RESTful APIs.
- Fixed styling regressions, optimized Vercel deployments, and delivered responsive full-stack web applications to repeat clients.`,
        skills: [
          "React",
          "Next.js",
          "Spline",
          "Firebase",
          "REST APIs",
          "AI Integrations",
          "Vercel",
          "Tailwind CSS",
        ],
      },
      {
        id: "1",
        title: "Website Designer & Developer",
        employmentPeriod: {
          start: "2024",
          end: "2024",
        },
        employmentType: "Part-time",
        icon: "code",
        description: `- Fixed UI bugs, optimized layouts, and shipped custom features across Fiverr client projects.
- Migrated a React storefront application to Next.js for faster load times and stronger SEO indexing.`,
        skills: [
          "React",
          "Next.js",
          "CSS",
          "Bug Fixing",
          "SEO",
        ],
      },
    ],
    isCurrentEmployer: true,
  },
]
