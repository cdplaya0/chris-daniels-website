import { getContent } from '../lib/content.js';
import { withBase } from '../lib/urls.js';

export async function GET() {
  const { settings, projects, career } = await getContent();
  const origin = 'https://cdplaya0.github.io';
  const projectLines = projects.map((project) => {
    const details = [
      `- ${project.title}: ${project.summary}`,
      `  ${origin}${withBase(`/projects/${encodeURIComponent(project.slug)}/`)}`,
    ];
    if (project.role) details.push(`  Role: ${project.role}`);
    if (project.technologies?.length) details.push(`  Skills: ${project.technologies.join(', ')}`);
    if (project.metrics?.length) details.push(`  Key metrics: ${project.metrics.map((metric) => `${metric.value} ${metric.label}`).join('; ')}`);
    if (project.outcome) details.push(`  Outcome: ${project.outcome}`);
    return details.join('\n');
  }).join('\n');
  const careerLines = career.map((entry) => `- ${entry.period}: ${entry.role}, ${entry.organization}`).join('\n');
  const body = `# ${settings.name}

> ${settings.intro}

## Profile

${settings.about || settings.intro}

## Career

${careerLines || 'No career entries are currently published.'}

## Projects

${projectLines || 'No projects are currently published.'}

## Primary pages

- [Home](${origin}${withBase('/')})
- [Projects](${origin}${withBase('/projects/')})
- [Career](${origin}${withBase('/career/')})
- [About](${origin}${withBase('/about/')})
- [Contact](${origin}${withBase('/contact/')})
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
