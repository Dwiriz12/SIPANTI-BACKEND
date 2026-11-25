import { ConflictException, Injectable, NotFoundException, } from '@nestjs/common';
import { AnakAsuh, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAnakAsuhDto } from './dto/create-anak-asuh.dto.js';
import { UpdateAnakAsuhDto } from './dto/update-anak-asuh.dto.js';

@Injectable()
export class AnakAsuhService {
  constructor(private readonly prisma:
    PrismaService) { }

  async findAll() {
    const data = await
      this.prisma.anakAsuh.findMany({
        orderBy: { createdAt: 'desc' },
      });

    return data.map((anak) =>
      this.lengkapi(anak));
  }

  async statistik() {
    const total = await this.prisma.anakAsuh.count();

    const aktif = await this.prisma.anakAsuh.count({
      where: { status: 'Aktif' },
    });

    const alumni = await this.prisma.anakAsuh.count({
      where: { status: 'Alumni' },
    });

    return { total, aktif, alumni };
  }

  async findOne(id: string) {
    const anak = await
      this.prisma.anakAsuh.findUnique({
        where: { id }
      });

    if (!anak) {
      throw new NotFoundException(
        `Anak asuh dengan id ${id} tidak 
  ditemukan`,
      );
    }

    return this.lengkapi(anak);
  }

  async create(dto: CreateAnakAsuhDto) {
    const duplikat = await
      this.prisma.anakAsuh.findFirst({
        where: {
          nama: dto.nama,
          tanggalLahir: new
            Date(dto.tanggalLahir),
        },
      });

    if (duplikat) {
      throw new ConflictException(
        'Anak asuh dengan nama dan tanggal lahir yang sama sudah ada',
      );
    }

    const anakBaru = await
      this.prisma.anakAsuh.create({
        data: {
          ...dto,
          id: await this.buatId(),
          tanggalLahir: new
            Date(dto.tanggalLahir),
          tanggalMasukPanti: new
            Date(dto.tanggalMasukPanti),
          dokumen: dto.dokumen ?? [],
          riwayatKegiatan: dto.riwayatKegiatan
            ?? [],
        },
      });

    return this.lengkapi(anakBaru);
  }

  async update(id: string, dto:
    UpdateAnakAsuhDto) {
    try {
      const hasil = await
        this.prisma.anakAsuh.update({
          where: { id },
          data: {
            ...dto,
            tanggalLahir: dto.tanggalLahir
              ? new Date(dto.tanggalLahir)
              : undefined,
            tanggalMasukPanti:
              dto.tanggalMasukPanti
                ? new Date(dto.tanggalMasukPanti)
                : undefined,
          },
        });

      return this.lengkapi(hasil);
    } catch (error) {
      if (
        error instanceof
        Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Anak asuh dengan id ${id} tidak 
  ditemukan`,
        );
      }

      throw error;
    }
  }

  async remove(id: string) {
    try {
      const hasil = await
        this.prisma.anakAsuh.delete({ where: { id } });
      return this.lengkapi(hasil);
    } catch (error) {
      if (
        error instanceof
        Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(
          `Anak asuh dengan id ${id} tidak 
  ditemukan`,
        );
      }

      throw error;
    }
  }

  private hitungUsia(tanggalLahir: Date |
    string): string {
    const lahir = new Date(tanggalLahir);
    const sekarang = new Date();

    if (Number.isNaN(lahir.getTime())) return '';

    let usia = sekarang.getFullYear() -
      lahir.getFullYear();
    const selisihBulan = sekarang.getMonth() -
      lahir.getMonth();

    if (
      selisihBulan < 0 ||
      (selisihBulan === 0 &&
        sekarang.getDate() < lahir.getDate())
    ) {
      usia -= 1;
    }

    return usia > 0 ? `${usia} Tahun` : '';
  }

  private lengkapi(anak: AnakAsuh) {
    return {
      ...anak,
      usia:
        this.hitungUsia(anak.tanggalLahir),
      dokumen: anak.dokumen ?? [],
      riwayatKegiatan: anak.riwayatKegiatan ??
        [],
    };
  }

  private async buatId(): Promise<string> {
    const tahun = new Date().getFullYear();
    const daftar = await
      this.prisma.anakAsuh.findMany({
        select: { id: true },
      });

    const nomorTerbesar = daftar.reduce((maks,
      anak) => {
      const nomor =
        Number(anak.id.split('-').pop());
      return Number.isFinite(nomor) && nomor >
        maks ? nomor : maks;
    }, 0);

    return `AA-${tahun}-${String(nomorTerbesar
      + 1).padStart(3, '0')}`;
  }
}