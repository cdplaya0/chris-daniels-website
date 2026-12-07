import { createClient } from '@sanity/client';

const sample = {
  settings: {
    name: 'Chris Daniels',
    role: 'Digital Experience and Website Product Lead',
    intro: 'Creating accessible, secure, and fast digital experiences that stay true to the brand and improve conversion.',
    about: 'I work at the intersection of marketing strategy and hands-on web delivery. My experience includes owning a major beverage brand website, improving technical and accessibility outcomes, and connecting website, campaign and CRM performance.',
    aboutTitles: [
      { line1: 'Digital', line2: 'Experience' },
      { line1: 'Web', line2: 'Development' },
      { line1: 'Marketing', line2: 'Automation' },
      { line1: 'Email', line2: 'Development' },
      { line1: 'Demand', line2: 'Generation' },
    ],
    links: [],
  },
  projects: [
    {
      title: 'Essentia Website Accessibility Remediation',
      slug: 'essentia-accessibility',
      summary: 'Led accessibility improvements for Essentiawater.com by applying Deque/Axe standards to WordPress components and production workflows.',
      category: 'Accessibility',
      year: '2023–2026',
      role: 'Website product owner and hands-on accessibility contributor',
      technologies: ['WordPress', 'Axe DevTools', 'Deque standards', 'ARIA', 'Screen-reader testing', 'Lighthouse'],
      images: [
        { url: '/images/sample-overview.svg', alt: 'Sample project overview placeholder', width: 1200, height: 750 },
        { url: '/images/sample-detail.svg', alt: 'Sample project detail placeholder', width: 1200, height: 750 },
      ],
      problem: 'The website needed repeatable accessibility improvements across WordPress components, carousels, interactive elements and screen-reader experiences.',
      approach: 'Conducted Axe and Deque-based audits, remediated component and ARIA issues, evaluated accessible carousel options and embedded accessibility requirements into ongoing production and creative workflows.',
      outcome: 'Improved the website accessibility baseline and reached a 100 desktop Lighthouse Accessibility score in a point-in-time audit.',
      featured: true,
    },
    {
      title: 'Essentia Technical Website Performance',
      slug: 'essentia-technical-performance',
      summary: 'Improved Essentiawater.com technical health through component-level front-end performance work, SEO governance and infrastructure coordination.',
      category: 'Web Performance',
      year: '2023–2026',
      role: 'Digital experience owner and performance contributor',
      technologies: ['Core Web Vitals', 'Lighthouse', 'SEMrush', 'WordPress', 'GTmetrix', 'Google Search Console', 'Cloudflare'],
      images: [
        { url: '/images/sample-detail.svg', alt: 'Sample project detail placeholder', width: 1200, height: 750 },
        { url: '/images/sample-overview.svg', alt: 'Sample project overview placeholder', width: 1200, height: 750 },
      ],
      problem: 'The owned website needed stronger technical health and more consistent front-end performance across media, scripts, fonts, caching and third-party tags.',
      approach: 'Audited and optimized component-level assets, including image sizing, video payloads, CSS, JavaScript execution, tag overhead, LCP discovery and network chains. Used Lighthouse, GTmetrix and SEMrush as measurement tools while coordinating SEO and infrastructure ownership.',
      outcome: 'Reached 98% SEMrush Site Health and 100 desktop Lighthouse Best Practices, plus 100 desktop Lighthouse Accessibility, in point-in-time audits.',
      featured: true,
    },
    {
      title: 'Essentia Connected Conversion Journey',
      slug: 'essentia-conversion-journey',
      summary: 'Established a website conversion and measurement program connecting behavioral analytics, A/B testing, CTAs and campaign activity.',
      category: 'Conversion Optimization',
      year: '2024–2026',
      role: 'Conversion optimization and analytics lead',
      technologies: ['A/B testing', 'Behavioral analytics', 'GA4', 'CTA optimization', 'CRM', 'Campaign analytics'],
      images: [
        { url: '/images/sample-overview.svg', alt: 'Sample project overview placeholder', width: 1200, height: 750 },
      ],
      problem: 'Essentia needed to evaluate the website beyond traffic and better understand how content, campaigns and consumer paths contributed to engagement and conversion.',
      approach: 'Established continuous A/B testing and CTA improvement practices, expanded source-to-engagement-to-conversion measurement and connected website behavior with CRM, social and outbound campaign activity.',
      outcome: 'Created a repeatable conversion-optimization discipline and a fuller consumer journey, while supporting the website’s engagement and completed-cart-value objectives.',
      featured: false,
    },
    {
      title: 'Essentia Digital Experience Ownership',
      slug: 'essentia-digital-experience',
      summary: 'Expanded ownership of Essentiawater.com across strategy, content, analytics, development, governance and future platform planning.',
      category: 'Digital Product',
      year: '2023–2026',
      role: 'Website product owner',
      technologies: ['WordPress', 'Digital strategy', 'Analytics', 'SEO', 'Accessibility', 'Platform strategy', 'Governance'],
      images: [
        { url: '/images/sample-detail.svg', alt: 'Sample project detail placeholder', width: 1200, height: 750 },
      ],
      problem: 'The website required end-to-end stewardship that balanced urgent campaign needs with long-term performance, governance and platform decisions.',
      approach: 'Owned the roadmap and content activation process, coordinated technical dependencies and continuously prioritized performance, accessibility, conversion, search and security work. Led assessment of standalone and future enterprise-platform options.',
      outcome: 'Established Essentiawater.com as a continuously optimized owned marketing platform with clearer operational ownership and a stronger foundation for future growth.',
      featured: false,
    },
  ],
  career: [
    { role: 'Digital Experience and Website Product Lead', organization: 'Essentia', period: '2023 – 2026', description: 'Led end-to-end stewardship of Essentiawater.com across strategy, content, analytics, WordPress development, performance, accessibility, governance and conversion optimization.\n• Improved SEMrush Site Health to 98%\n• Reached 100 desktop Lighthouse Accessibility and 100 desktop Lighthouse Best Practices scores\n• Established ongoing A/B testing and consumer-journey measurement\n• Applied Axe/Deque standards to WordPress accessibility remediation' },
  ],
  careerOverview: {
    profile: 'Digital experience leader with hands-on website product ownership spanning conversion optimization, front-end performance, accessibility, analytics, SEO, security and platform strategy.',
    highlights: 'Led end-to-end stewardship of Essentiawater.com across strategy, content, development and governance.\nReached 100 desktop Lighthouse Accessibility and 100 desktop Lighthouse Best Practices scores in point-in-time audits.\nImproved SEMrush Site Health to 98% through technical SEO and front-end performance work.\nApplied Axe/Deque standards to WordPress accessibility remediation.\nEstablished conversion optimization and cross-channel consumer-journey measurement.',
  },
};

const projectId = import.meta.env.SANITY_STUDIO_PROJECT_ID;
const dataset = import.meta.env.SANITY_STUDIO_DATASET;

export const isSample = !projectId;

export async function getContent() {
  if (isSample) return sample;

  const client = createClient({
    projectId,
    dataset: dataset || 'production',
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'published',
  });
  const content = await client.fetch(`{
    "settings": *[_type == "siteSettings"] | order(_createdAt asc)[0] {
      name, role, location, intro, about, email, links,
      aboutTitles[] { line1, line2 },
      "portrait": portrait { "url": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }
    },
    "projects": *[_type == "project" && defined(slug.current)] | order(coalesce(order, 9999) asc, _createdAt desc) {
      title, "slug": slug.current, summary, category, year, role, technologies, order,
      videos[] { title, url },
      metrics[] { value, label },
      "cover": image { "url": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height },
      "gallery": images[] { "url": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height },
      problem, approach, outcome, links, featured
    },
    "career": *[_type == "career"] | order(coalesce(order, 9999) asc, _createdAt desc) {
      role, organization, period, description
    },
    "careerOverview": *[_type == "careerOverview"] | order(_createdAt asc)[0] {
      highlights, profile
    }
  }`);

  if (!content.settings) {
    throw new Error('No published Site settings document found in Sanity. Create and publish one before building.');
  }
  content.projects = content.projects.map((project) => {
    if (project.slug === 'fingerflip-inc-community') {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      return {
        ...project,
        images: [
          { url: `${base}/images/fingerflip-video-library.png`, alt: 'Fingerflip forum video library showing full-length fingerboarding videos.', width: 1498, height: 768 },
          { url: `${base}/images/fingerflip-flatface-archive.jpg`, alt: 'Archived Fingerflip homepage and Flatface advertisement layout.', width: 768, height: 1404 },
          { url: `${base}/images/fingerflip-community-chat.png`, alt: 'Fingerflip community Forum and YouTube Chat welcome graphic.', width: 1498, height: 768 },
        ],
      };
    }
    return {
      ...project,
      images: [project.cover, ...(project.gallery || [])].filter((image) => image?.url),
    };
  }).sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
  return content;
}

export function safeUrl(url) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return ['https:', 'http:', 'mailto:'].includes(parsed.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}
