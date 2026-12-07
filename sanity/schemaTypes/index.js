import { defineField, defineType } from 'sanity';

const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'url',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['https', 'http', 'mailto'] }),
    }),
  ],
});

const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'role', title: 'Role or specialty', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'location', type: 'string' }),
    defineField({ name: 'intro', title: 'Homepage introduction', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: 'about', title: 'About me', type: 'text', rows: 6 }),
    defineField({
      name: 'aboutTitles',
      title: 'About page rotating titles',
      type: 'array',
      description: 'Optional two-line titles shown in sequence on the About page.',
      validation: (rule) => rule.max(8),
      of: [{
        type: 'object',
        name: 'aboutTitle',
        title: 'Title',
        fields: [
          defineField({ name: 'line1', title: 'First line', type: 'string', validation: (rule) => rule.required().max(40) }),
          defineField({ name: 'line2', title: 'Second line', type: 'string', validation: (rule) => rule.required().max(40) }),
        ],
        preview: {
          select: { line1: 'line1', line2: 'line2' },
          prepare: ({ line1, line2 }) => ({ title: `${line1 || ''} ${line2 || ''}` }),
        },
      }],
    }),
    defineField({
      name: 'portrait',
      title: 'About photo',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', title: 'Image description', type: 'string', validation: (rule) => rule.required() })],
    }),
    defineField({ name: 'email', type: 'string', validation: (rule) => rule.email() }),
    defineField({ name: 'links', type: 'array', of: [{ type: 'link' }] }),
  ],
});

const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (rule) => rule.required() }),
    defineField({ name: 'summary', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: 'category', title: 'Discipline or category', type: 'string' }),
    defineField({ name: 'year', type: 'string' }),
    defineField({ name: 'role', title: 'Your role', type: 'string' }),
    defineField({ name: 'technologies', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'image', title: 'Cover image', type: 'image', description: 'Optional. Shown first in the project gallery.', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Image description', type: 'string', validation: (rule) => rule.required() })] }),
    defineField({
      name: 'images',
      title: 'Additional images',
      type: 'array',
      description: 'Add images in the order they should appear after the cover.',
      of: [{
        type: 'image',
        options: { hotspot: true },
        fields: [defineField({ name: 'alt', title: 'Image description', type: 'string', validation: (rule) => rule.required() })],
      }],
    }),
    defineField({
      name: 'videos',
      title: 'YouTube videos',
      type: 'array',
      description: 'Add up to 3 YouTube videos. The first video is also used on the project card.',
      validation: (rule) => rule.max(3),
      of: [{
        type: 'object',
        name: 'youtubeVideo',
        title: 'YouTube video',
        fields: [
          defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
          defineField({
            name: 'url',
            title: 'YouTube URL',
            type: 'url',
            validation: (rule) => rule.required().uri({ scheme: ['https', 'http'] }),
          }),
        ],
        preview: { select: { title: 'title', subtitle: 'url' } },
      }],
    }),
    defineField({
      name: 'metrics',
      title: 'Highlighted metrics',
      type: 'array',
      description: 'Optional large-format project results, such as 160% Improvement in ROI.',
      validation: (rule) => rule.max(6),
      of: [{
        type: 'object',
        name: 'projectMetric',
        title: 'Project metric',
        fields: [
          defineField({
            name: 'value',
            title: 'Large metric value',
            type: 'string',
            validation: (rule) => rule.required().max(24),
            description: 'Examples: 160%, 14K, 98%, 2.2M',
          }),
          defineField({
            name: 'label',
            title: 'Metric description',
            type: 'string',
            validation: (rule) => rule.required().max(80),
            description: 'Examples: Improvement in ROI, Subscribers, Page views',
          }),
        ],
        preview: {
          select: { value: 'value', label: 'label' },
          prepare: ({ value, label }) => ({ title: value, subtitle: label }),
        },
      }],
    }),
    defineField({ name: 'problem', title: 'The challenge', type: 'text', rows: 5 }),
    defineField({ name: 'approach', type: 'text', rows: 5 }),
    defineField({ name: 'outcome', type: 'text', rows: 5 }),
    defineField({ name: 'links', type: 'array', of: [{ type: 'link' }] }),
    defineField({ name: 'featured', type: 'boolean', initialValue: false }),
    defineField({ name: 'order', type: 'number', description: 'Lower numbers appear first.' }),
  ],
  preview: { select: { title: 'title', subtitle: 'category', media: 'image' } },
});

const career = defineType({
  name: 'career',
  title: 'Career entry',
  type: 'document',
  fields: [
    defineField({ name: 'role', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'organization', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'period', title: 'Period (e.g. 2022 – Present)', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'description', type: 'text', rows: 4 }),
    defineField({ name: 'order', type: 'number', description: 'Lower numbers appear first.' }),
  ],
  preview: { select: { title: 'role', subtitle: 'organization' } },
});

const careerOverview = defineType({
  name: 'careerOverview',
  title: 'Career overview',
  type: 'document',
  fields: [
    defineField({ name: 'highlights', title: 'Career highlights', type: 'text', rows: 10, description: 'Enter one highlight per line.' }),
    defineField({ name: 'profile', title: 'Career profile', type: 'text', rows: 10 }),
  ],
  preview: { prepare: () => ({ title: 'Career overview' }) },
});

export const schemaTypes = [link, siteSettings, project, career, careerOverview];
