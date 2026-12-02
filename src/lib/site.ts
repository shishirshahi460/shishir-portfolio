export const siteConfig = {
  name: "Shishir Shahi",
  title: "Full-Stack Software Engineer & Digital Marketer",
  description:
    "Portfolio and blog of Shishir Shahi: software engineer, BIT graduate and MCS student from Kathmandu, Nepal. Web development, digital marketing and HCI.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.shishirshahi.com.np",
  email: "shishirshahi05@gmail.com",
  location: "Kathmandu, Nepal",
  googleVerification: "R6uobJ-IAE2TCq-jc1UTtXiD2o_jayQm5bFmbKJ-8TM",
  socials: [
    { name: "LinkedIn", href: "https://np.linkedin.com/in/shishirshahi" },
    { name: "GitHub", href: "https://github.com/shishirshahi460" },
    { name: "Instagram", href: "https://instagram.com/shishir.05" },
    { name: "Facebook", href: "https://www.facebook.com/ShishirShahiVlogs" },
    { name: "YouTube", href: "https://www.youtube.com/@shishir.05" },
    { name: "TikTok", href: "https://vt.tiktok.com/ZSdKeg41R/" },
  ],
} as const;
