import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { ServicePackage } from '@/types/service-package';

const LOCAL_DATA_FILE = path.join(process.cwd(), 'data', 'packages.json');
const SERVERLESS_DATA_FILE = path.join(
  os.tmpdir(),
  'service-catalogue-packages.json'
);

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

function getDataFilePath(): string {
  return process.env.VERCEL ? SERVERLESS_DATA_FILE : LOCAL_DATA_FILE;
}

async function ensureDataFile(): Promise<string> {
  const filePath = getDataFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(
      filePath,
      JSON.stringify(SEED_PACKAGES, null, 2),
      'utf-8'
    );
  }
  return filePath;
}

export async function readPackages(): Promise<ServicePackage[]> {
  const filePath = await ensureDataFile();
  const raw = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(raw) as ServicePackage[];
}

export async function writePackages(packages: ServicePackage[]): Promise<void> {
  const filePath = await ensureDataFile();
  await fs.writeFile(filePath, JSON.stringify(packages, null, 2), 'utf-8');
}