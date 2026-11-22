-- CreateTable
CREATE TABLE "anak_asuh" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "jenisKelamin" TEXT NOT NULL,
    "tempatLahir" TEXT NOT NULL,
    "tanggalLahir" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Aktif',
    "statusPendidikan" TEXT NOT NULL,
    "sekolah" TEXT,
    "kelas" TEXT,
    "semester" TEXT,
    "tahunMasuk" INTEGER,
    "tahunLulus" INTEGER,
    "golonganDarah" TEXT NOT NULL,
    "riwayatPenyakit" TEXT,
    "alergi" TEXT,
    "tanggalMasukPanti" TIMESTAMP(3) NOT NULL,
    "asalDaerah" TEXT NOT NULL,
    "namaWali" TEXT NOT NULL,
    "teleponWali" TEXT NOT NULL,
    "keterangan" TEXT,
    "foto" TEXT,
    "dokumen" JSONB,
    "riwayatKegiatan" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anak_asuh_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "anak_asuh_nama_tanggalLahir_key" ON "anak_asuh"("nama", "tanggalLahir");
