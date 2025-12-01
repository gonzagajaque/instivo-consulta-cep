import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { addressSchema, type Address } from '@cep-address-form/core';

const dataDir = path.join(process.cwd(), 'data');
const filePath = path.join(dataDir, 'addresses.json');

async function ensureDataDir() {
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }
}

async function readAddresses(): Promise<Address[]> {
  try {
    await ensureDataDir();
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error: unknown) {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return [];
    }
    throw error;
  }
}

async function writeAddresses(addresses: Address[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(addresses, null, 2), 'utf-8');
}

export async function GET() {
  try {
    const addresses = await readAddresses();
    return NextResponse.json(addresses);
  } catch (error) {
    console.error('Erro ao ler endereços:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar endereços' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = addressSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validationResult.error.errors },
        { status: 400 }
      );
    }

    const newAddress: Address = validationResult.data;

    const addresses = await readAddresses();

    addresses.push(newAddress);

    await writeAddresses(addresses);

    return NextResponse.json(newAddress, { status: 201 });
  } catch (error) {
    console.error('Erro ao salvar endereço:', error);
    return NextResponse.json(
      { error: 'Erro ao salvar endereço' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const index = parseInt(searchParams.get('index') || '-1', 10);

    if (isNaN(index) || index < 0) {
      return NextResponse.json({ error: 'Índice inválido' }, { status: 400 });
    }

    const addresses = await readAddresses();

    if (index >= addresses.length) {
      return NextResponse.json(
        { error: 'Endereço não encontrado' },
        { status: 404 }
      );
    }

    addresses.splice(index, 1);
    await writeAddresses(addresses);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Erro ao excluir endereço:', error);
    return NextResponse.json(
      { error: 'Erro ao excluir endereço' },
      { status: 500 }
    );
  }
}
