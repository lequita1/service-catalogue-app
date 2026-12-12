import { NextRequest, NextResponse } from 'next/server';
import { readPackages, writePackages } from '@/lib/storage';
import {
  PackageInput,
  ServicePackage,
  validatePackageInput,
} from '@/types/service-package';

function isAdmin(request: NextRequest): boolean {
  return request.headers.get('x-role') === 'admin';
}

export async function GET(request: NextRequest) {
  try {
    const packages = await readPackages();
    const admin = isAdmin(request);

    // Non-admin (Public Catalogue) requests only receive published packages
    const visiblePackages = admin
      ? packages
      : packages.filter((pkg) => pkg.isPublished);

    return NextResponse.json({ packages: visiblePackages });
  } catch {
    return NextResponse.json(
      { message: 'Failed to load service packages.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { message: 'Forbidden: Admin role required to create packages.' },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as PackageInput;
    const validation = validatePackageInput(body);

    if (!validation.valid || !validation.sanitized) {
      return NextResponse.json(
        {
          message: 'Validation failed.',
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const packages = await readPackages();
    const newPackage: ServicePackage = {
      id: `pkg-${Date.now()}`,
      ...validation.sanitized,
      updatedAt: new Date().toISOString(),
    };

    const updated = [newPackage, ...packages];
    await writePackages(updated);

    return NextResponse.json({ package: newPackage }, { status: 201 });
  } catch {
    return NextResponse.json(
      { message: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}