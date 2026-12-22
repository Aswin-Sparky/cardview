import { z } from 'zod';

const socialPlatformEnum = z.enum([
  'github',
  'gitlab',
  'linkedin',
  'instagram',
  'x',
  'youtube',
  'twitch',
  'discord',
  'telegram',
  'reddit',
  'facebook',
  'tiktok',
  'website',
  'email',
  'spotify',
  'stackoverflow',
  'devto',
  'medium',
]);

const availabilityEnum = z.enum(['available', 'open', 'busy', 'offline', 'none']);
const avatarShapeEnum = z.enum(['circle', 'rounded', 'squircle', 'square', 'hexagon']);
const socialStyleEnum = z.enum(['icon-label', 'icon-only', 'pill', 'circle', 'square', 'minimal']);
const bgLayerTypeEnum = z.enum([
  'solid',
  'linear-gradient',
  'radial-gradient',
  'mesh-gradient',
  'animated-gradient',
  'pattern',
  'grid',
  'dots',
  'noise',
  'orbits',
  'glow',
  'waves',
  'particles',
  'mountains',
  'aurora',
  'horizon',
]);

export const socialLinkSchema = z.object({
  platform: socialPlatformEnum,
  handle: z.string().trim().min(1).max(80),
  url: z.string().trim().max(500).optional(),
});

export const statItemSchema = z.object({
  label: z.string().trim().min(1).max(24),
  value: z.string().trim().min(1).max(16),
});

export const backgroundLayerSchema = z.object({
  type: bgLayerTypeEnum,
  color: z.string().max(64).optional(),
  colors: z.array(z.string().max(64)).max(8).optional(),
  pattern: z.string().max(64).optional(),
  opacity: z.number().min(0).max(1).optional(),
  angle: z.number().min(0).max(360).optional(),
  scale: z.number().min(0.25).max(4).optional(),
  rotation: z.number().min(-360).max(360).optional(),
  x: z.number().min(-500).max(2000).optional(),
  y: z.number().min(-500).max(2000).optional(),
  blur: z.number().min(0).max(60).optional(),
  blendMode: z.enum(['normal', 'multiply', 'screen', 'overlay', 'soft-light', 'lighten']).optional(),
  animated: z.boolean().optional(),
  spacing: z.number().min(6).max(120).optional(),
  size: z.number().min(1).max(800).optional(),
});

export const cardConfigSchema = z.object({
  profile: z.object({
    name: z.string().trim().min(1, 'name is required').max(80),
    username: z.string().trim().max(48).optional(),
    description: z.string().trim().max(320).optional(),
    avatar: z.string().trim().max(2048).optional(),
    avatarDataUri: z.string().optional(),
    location: z.string().trim().max(64).optional(),
    website: z.string().trim().max(200).optional(),
    company: z.string().trim().max(64).optional(),
    jobTitle: z.string().trim().max(64).optional(),
    status: z.string().trim().max(48).optional(),
    availability: availabilityEnum.optional(),
    verified: z.boolean().optional(),
    label: z.string().trim().max(36).optional(),
    customText: z.string().trim().max(120).optional(),
    qrValue: z.string().trim().max(200).optional(),
    skills: z.array(z.string().trim().min(1).max(24)).max(12).optional(),
    stats: z.array(statItemSchema).max(6).optional(),
    socials: z.array(socialLinkSchema).max(10).optional(),
  }),
  design: z
    .object({
      theme: z.string().trim().max(64).optional(),
      layout: z.string().trim().max(64).optional(),
      colors: z
        .object({
          background: z.string().max(64).optional(),
          surface: z.string().max(64).optional(),
          text: z.string().max(64).optional(),
          mutedText: z.string().max(64).optional(),
          accent: z.string().max(64).optional(),
          secondaryAccent: z.string().max(64).optional(),
          icon: z.string().max(64).optional(),
          border: z.string().max(64).optional(),
          pattern: z.string().max(64).optional(),
        })
        .optional(),
      background: z
        .object({
          type: bgLayerTypeEnum.optional(),
          color: z.string().max(64).optional(),
          colors: z.array(z.string().max(64)).max(8).optional(),
          pattern: z.string().max(64).optional(),
          patternColor: z.string().max(64).optional(),
          patternOpacity: z.number().min(0).max(1).optional(),
          animated: z.boolean().optional(),
          angle: z.number().min(0).max(360).optional(),
          layers: z.array(backgroundLayerSchema).max(8).optional(),
        })
        .optional(),
      typography: z
        .object({
          fontFamily: z.enum(['sans', 'mono', 'serif', 'display', 'embedded']).optional(),
          nameSize: z.number().min(14).max(64).optional(),
          descriptionSize: z.number().min(9).max(28).optional(),
          letterSpacing: z.number().min(-4).max(12).optional(),
          nameWeight: z.number().min(300).max(900).optional(),
          lineHeight: z.number().min(1).max(2.2).optional(),
          uppercaseName: z.boolean().optional(),
        })
        .optional(),
      border: z
        .object({
          width: z.number().min(0).max(10).optional(),
          color: z.string().max(64).optional(),
          radius: z.number().min(0).max(60).optional(),
          style: z.enum(['solid', 'dashed', 'double', 'glow']).optional(),
          opacity: z.number().min(0).max(1).optional(),
        })
        .optional(),
      shadow: z
        .object({
          enabled: z.boolean().optional(),
          color: z.string().max(64).optional(),
          blur: z.number().min(0).max(50).optional(),
          offsetY: z.number().min(0).max(30).optional(),
          opacity: z.number().min(0).max(1).optional(),
        })
        .optional(),
      dimensions: z
        .object({
          width: z.number().min(280).max(1600).optional(),
          height: z.number().min(90).max(1000).optional(),
          padding: z.number().min(8).max(80).optional(),
          gap: z.number().min(4).max(60).optional(),
          alignment: z.enum(['left', 'center', 'right']).optional(),
        })
        .optional(),
      avatar: z
        .object({
          size: z.number().min(32).max(240).optional(),
          shape: avatarShapeEnum.optional(),
          border: z.boolean().optional(),
          borderWidth: z.number().min(0).max(10).optional(),
          borderColor: z.string().max(64).optional(),
          glow: z.boolean().optional(),
          status: availabilityEnum.optional(),
        })
        .optional(),
      animation: z
        .object({
          preset: z.string().max(64).optional(),
          speed: z.enum(['slow', 'normal', 'fast']).optional(),
          durationMs: z.number().min(150).max(30000).optional(),
          delayMs: z.number().min(0).max(10000).optional(),
          stagger: z.boolean().optional(),
          loop: z.boolean().optional(),
          reducedMotion: z.boolean().optional(),
          disabled: z.boolean().optional(),
        })
        .optional(),
      optimize: z.boolean().optional(),
      embedFonts: z.boolean().optional(),
    })
    .optional(),
  components: z
    .object({
      avatar: z.boolean().optional(),
      name: z.boolean().optional(),
      username: z.boolean().optional(),
      description: z.boolean().optional(),
      location: z.boolean().optional(),
      website: z.boolean().optional(),
      company: z.boolean().optional(),
      jobTitle: z.boolean().optional(),
      status: z.boolean().optional(),
      availability: z.boolean().optional(),
      socials: z.boolean().optional(),
      skills: z.boolean().optional(),
      stats: z.boolean().optional(),
      divider: z.boolean().optional(),
      verified: z.boolean().optional(),
      qr: z.boolean().optional(),
      label: z.boolean().optional(),
      chrome: z.boolean().optional(),
      socialStyle: socialStyleEnum.optional(),
      iconColor: z.string().max(64).optional(),
      customText: z.string().max(120).optional(),
    })
    .optional(),
});

export type ValidatedCardConfig = z.infer<typeof cardConfigSchema>;
