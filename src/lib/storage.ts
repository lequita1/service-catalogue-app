import { promises as fs } from 'fs';
import path from 'path';
import { ServicePackage } from '@/types/service-package';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'packages.json');

const SEED_PACKAGES: ServicePackage[] = [
  {
    id: 'pkg-101',
    name: 'Starter Landing Page',
    category: 'Web Development',
    price: 450,
    billingCycle: 'One-time',
    description:
      'Responsive single-page marketing site with contact form integration and basic SEO setup.',
    isPublished: true,
    updatedAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'pkg-102',
    name: 'Growth Brand Identity Kit',
    category: 'Design',
    price: 750,
    billingCycle: 'One-time',
    description:
      'Logo suite, typography system, color palette, and social media templates for emerging teams.',
    isPublished: true,
    updatedAt: '2026-12-10T10:30:00.000Z',
  },
  {
    id: 'pkg-103',
    name: 'Monthly Care & Security Retainer',
    category: 'Maintenance',
    price: 180,
    billingCycle: 'Monthly',
    description:
      'Weekly backups, dependency updates, uptime monitoring, and 4 hours of content edits.',
    isPublished: true,
    updatedAt: '2026-12-10T11:15:00.000Z',
  },
  {
    id: 'pkg-104',
    name: 'Custom E-Commerce Storefront',
    category: 'Web Development',
    price: 1600,
    billingCycle: 'One-time',
    description:
      'Full product catalogue, checkout workflow, and inventory dashboard tailored for retail brands.',
    isPublished: false,
    updatedAt: '2026-12-11T08:00:00.000Z',
  },
  {
    id: 'pkg-105',
    name: 'Technical Architecture Audit',
    category: 'Consulting',
    price: 320,
    billingCycle: 'One-time',
    description:
      'Codebase health review, performance bottleneck report, and prioritized roadmap.',
    isPublished: false,
    updatedAt: '2026-12-11T08:45:00.000Z',
  },
];

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(
      DATA_FILE,
      JSON.stringify(SEED_PACKAGES, null, 2),
      'utf-8'
    );
  }
}

export async function readPackages(): Promise<ServicePackage[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as ServicePackage[];
}

export async function writePackages(packages: ServicePackage[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(packages, null, 2), 'utf-8');
}