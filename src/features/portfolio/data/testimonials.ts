import type { Testimonial } from "../types/testimonials"

/**
 * TESTIMONIALS_1: Long quotes (more than 50 characters)
 * TESTIMONIALS_2: Short quotes (50 characters or fewer)
 */

export const TESTIMONIALS_1: Testimonial[] = [
  {
    authorAvatar: "/spline-job.jpg",
    authorName: "Luke Didriksen",
    authorTagline: "Spline and Next.js Expert Needed",
    url: "https://www.upwork.com/freelancers/~01ec288c31651818ea#702292547842158592",
    quote:
      "Really enjoyed working together! The project was completed timely with great communication.",
    date: "2026-03-02",
  },
  {
    authorAvatar: "/fixux-job.png",
    authorName: "Alden DoRosario",
    authorTagline: "Fix UX For Vibe Coded App",
    url: "https://www.upwork.com/freelancers/~01ec288c31651818ea#702292547842158593",
    quote:
      "Muhammad K did a fantastic job with the UI and usability of the app. He is a good designer and has a nice eye for usability. I will definitely use him again.",
    date: "2025-08-27",
  },
]

export const TESTIMONIALS_2: Testimonial[] = [
  {
    authorAvatar:
      "https://ui-avatars.com/api/?name=Ricky+Bal&background=16A34A&color=fff&size=64",
    authorName: "Ricky Bal",
    authorTagline: "Fix Vercel Deployment",
    url: "https://www.upwork.com/freelancers/~01ec288c31651818ea#702292547842158594",
    quote:
      "5 stars! Fast communication. Effective execution. Thank you so much!",
    date: "2025-04-02",
  },
]
