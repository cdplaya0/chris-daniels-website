import { createClient } from '@sanity/client';

const sample = {
  settings: {
    name: 'Chris Daniels',
    role: 'Your role',
    intro: 'Add a short introduction in Sanity.',
    about: 'Add your background and interests in Sanity.',
    links: [],
  },
  projects: [
    {
      title: 'Example project one',
      slug: 'project-with-purpose',
      summary: 'Replace this with a short description of your project.',
      category: 'Example category',
      year: 'Year',
      role: 'Your role',
      technologies: ['Your skills', 'Your tools'],
      images: [
        { url: '/images/sample-overview.svg', alt: 'Sample project overview placeholder', width: 1200, height: 750 },
        { url: '/images/sample-detail.svg', alt: 'Sample project detail placeholder', width: 1200, height: 750 },
      ],
      problem: 'Describe the problem you set out to solve.',
      approach: 'Describe your approach.',
      outcome: 'Describe the result.',
      featured: true,
    },
    {
      title: 'Example project two',
      slug: 'another-good-idea',
      summary: 'Replace this with a short description of another project.',
      category: 'Another category',
      year: 'Year',
      role: 'Your role',
      technologies: ['Your skills', 'Your tools'],
      images: [
        { url: '/images/sample-detail.svg', alt: 'Sample project detail placeholder', width: 1200, height: 750 },
        { url: '/images/sample-overview.svg', alt: 'Sample project overview placeholder', width: 1200, height: 750 },
      ],
      problem: 'Describe the problem you set out to solve.',
      approach: 'Describe your approach.',
      outcome: 'Describe the result.',
      featured: true,
    },
  ],
  career: [
    { role: 'Example role', organization: 'Organization name', period: 'Year – present', description: 'Add a description of your work.' },
    { role: 'Previous role', organization: 'Organization name', period: 'Year – year', description: 'Add a description of your work.' },
  ],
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
      "portrait": portrait { "url": asset->url, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }
    },
    "projects": *[_type == "project" && defined(slug.current)] | order(coalesce(order, 9999) asc, _createdAt desc) {
      title, "slug": slug.current, summary, category, year, role, technologies,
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
  content.projects = content.projects.map((project) => ({
    ...project,
    images: [project.cover, ...(project.gallery || [])].filter((image) => image?.url),
  }));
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
