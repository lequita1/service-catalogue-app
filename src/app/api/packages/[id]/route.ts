import { NextRequest, NextResponse } from 'next/server';
import { readPackages, writePackages } from '@/lib/storage';
import { PackageInput, validatePackageInput } from '@/types/service-package';

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isAdmin(request: NextRequest): boolean {
  return request.headers.get('x-role') === 'admin';
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { message: 'Forbidden: Admin role required to edit packages.' },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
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
    const index = packages.findIndex((pkg) => pkg.id === id);

    if (index === -1) {
      return NextResponse.json(
        { message: 'Service package not found.' },
        { status: 404 }
      );
    }

    const updatedPackage = {
      ...packages[index],
      ...validation.sanitized,
      updatedAt: new Date().toISOString(),
    };

    packages[index] = updatedPackage;
    await writePackages(packages);

    return NextResponse.json({ package: updatedPackage });
  } catch {
    return NextResponse.json(
      { message: 'Failed to update service package.' },
      { status: 400 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { message: 'Forbidden: Admin role required to publish prices.' },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as { isPublished?: unknown };

    if (typeof body.isPublished !== 'boolean') {
      return NextResponse.json(
        { message: 'isPublished must be a boolean.' },
        { status: 400 }
      );
    }

    const packages = await readPackages();
    const index = packages.findIndex((pkg) => pkg.id === id);

    if (index === -1) {
      return NextResponse.json(
        { message: 'Service package not found.' },
        { status: 404 }
      );
    }

    packages[index] = {
      ...packages[index],
      isPublished: body.isPublished,
      updatedAt: new Date().toISOString(),
    };

    await writePackages(packages);
    return NextResponse.json({ package: packages[index] });
  } catch {
    return NextResponse.json(
      { message: 'Failed to update publish status.' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isAdmin(request)) {
    return NextResponse.json(
      { message: 'Forbidden: Admin role required to delete packages.' },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const packages = await readPackages();
  const filtered = packages.filter((pkg) => pkg.id !== id);

  if (filtered.length === packages.length) {
    return NextResponse.json(
      { message: 'Service package not found.' },
      { status: 404 }
    );
  }

  await writePackages(filtered);
  return NextResponse.json({ deletedId: id });
}