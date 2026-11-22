import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const data = JSON.parse(
    readFileSync(new URL('./anak-asuh.json',
        import.meta.url), 'utf8'),
);

for (const item of data) {
    const { usia, ...sisa } = item;

    const record = {
        ...sisa,
        tahunMasuk: item.tahunMasuk ?
            Number(item.tahunMasuk) : null,
        tanggalLahir: new Date(item.tanggalLahir),
        tanggalMasukPanti: new Date(item.tanggalMasukPanti),
        foto: item.foto ?? null,
        dokumen: item.dokumen ?? [],
        riwayatKegiatan: item.riwayatKegiatan ?? [],
    };

    await prisma.anakAsuh.upsert({
        where: { id: item.id },
        update: record,
        create: record,
    });
}

await prisma.$disconnect();
