export interface SeedPtnProgram {
  id: string;
  universityName: string;
  facultyName: string;
  programName: string;
  category: 'Saintek' | 'Soshum';
  quota: number;
  applicantCount: number;
  estimatedCutoff: number;
}

export const EXTRA_PTN_PROGRAMS: SeedPtnProgram[] = [
  // 19. UM (Universitas Negeri Malang)
  { id: 'ptn-091', universityName: 'Universitas Negeri Malang', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 95, applicantCount: 2350, estimatedCutoff: 642.0 },
  { id: 'ptn-092', universityName: 'Universitas Negeri Malang', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 120, applicantCount: 2680, estimatedCutoff: 638.0 },
  { id: 'ptn-093', universityName: 'Universitas Negeri Malang', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 140, applicantCount: 2510, estimatedCutoff: 628.0 },
  { id: 'ptn-094', universityName: 'Universitas Negeri Malang', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 50, applicantCount: 1840, estimatedCutoff: 688.0 },
  { id: 'ptn-095', universityName: 'Universitas Negeri Malang', facultyName: 'Fakultas Sastra', programName: 'Desain Komunikasi Visual', category: 'Soshum', quota: 75, applicantCount: 1490, estimatedCutoff: 615.0 },

  // 20. UNESA (Universitas Negeri Surabaya)
  { id: 'ptn-096', universityName: 'Universitas Negeri Surabaya', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 90, applicantCount: 2180, estimatedCutoff: 632.0 },
  { id: 'ptn-097', universityName: 'Universitas Negeri Surabaya', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 50, applicantCount: 1790, estimatedCutoff: 684.0 },
  { id: 'ptn-098', universityName: 'Universitas Negeri Surabaya', facultyName: 'Fakultas Ilmu Pendidikan', programName: 'Psikologi', category: 'Soshum', quota: 110, applicantCount: 2290, estimatedCutoff: 624.0 },
  { id: 'ptn-099', universityName: 'Universitas Negeri Surabaya', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 150, applicantCount: 1920, estimatedCutoff: 608.0 },
  { id: 'ptn-100', universityName: 'Universitas Negeri Surabaya', facultyName: 'Fakultas Ekonomika dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 130, applicantCount: 2140, estimatedCutoff: 618.0 },

  // 21. UNJ (Universitas Negeri Jakarta)
  { id: 'ptn-101', universityName: 'Universitas Negeri Jakarta', facultyName: 'FMIPA', programName: 'Ilmu Komputer', category: 'Saintek', quota: 60, applicantCount: 1750, estimatedCutoff: 648.0 },
  { id: 'ptn-102', universityName: 'Universitas Negeri Jakarta', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 110, applicantCount: 2620, estimatedCutoff: 644.0 },
  { id: 'ptn-103', universityName: 'Universitas Negeri Jakarta', facultyName: 'Fakultas Ekonomi', programName: 'Manajemen', category: 'Soshum', quota: 90, applicantCount: 2340, estimatedCutoff: 636.0 },
  { id: 'ptn-104', universityName: 'Universitas Negeri Jakarta', facultyName: 'Fakultas Ilmu Sosial', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 65, applicantCount: 1980, estimatedCutoff: 642.0 },
  { id: 'ptn-105', universityName: 'Universitas Negeri Jakarta', facultyName: 'Fakultas Ekonomi', programName: 'Akuntansi', category: 'Soshum', quota: 85, applicantCount: 1860, estimatedCutoff: 632.0 },

  // 22. UNSOED (Universitas Jenderal Soedirman)
  { id: 'ptn-106', universityName: 'Universitas Jenderal Soedirman', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 75, applicantCount: 2540, estimatedCutoff: 696.0 },
  { id: 'ptn-107', universityName: 'Universitas Jenderal Soedirman', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 70, applicantCount: 1640, estimatedCutoff: 634.0 },
  { id: 'ptn-108', universityName: 'Universitas Jenderal Soedirman', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 160, applicantCount: 2210, estimatedCutoff: 616.0 },
  { id: 'ptn-109', universityName: 'Universitas Jenderal Soedirman', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 95, applicantCount: 1790, estimatedCutoff: 622.0 },
  { id: 'ptn-110', universityName: 'Universitas Jenderal Soedirman', facultyName: 'Fakultas Ilmu Kesehatan', programName: 'Farmasi', category: 'Saintek', quota: 70, applicantCount: 1690, estimatedCutoff: 644.0 },

  // 23. UNEJ (Universitas Jember)
  { id: 'ptn-111', universityName: 'Universitas Jember', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 85, applicantCount: 2620, estimatedCutoff: 692.0 },
  { id: 'ptn-112', universityName: 'Universitas Jember', facultyName: 'Fakultas Ilmu Komputer', programName: 'Informatika', category: 'Saintek', quota: 80, applicantCount: 1580, estimatedCutoff: 626.0 },
  { id: 'ptn-113', universityName: 'Universitas Jember', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 210, applicantCount: 2450, estimatedCutoff: 605.0 },
  { id: 'ptn-114', universityName: 'Universitas Jember', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Akuntansi', category: 'Soshum', quota: 110, applicantCount: 1620, estimatedCutoff: 612.0 },
  { id: 'ptn-115', universityName: 'Universitas Jember', facultyName: 'Fakultas Farmasi', programName: 'Farmasi', category: 'Saintek', quota: 75, applicantCount: 1710, estimatedCutoff: 638.0 },

  // 24. UNAND (Universitas Andalas)
  { id: 'ptn-116', universityName: 'Universitas Andalas', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 120, applicantCount: 3180, estimatedCutoff: 698.0 },
  { id: 'ptn-117', universityName: 'Universitas Andalas', facultyName: 'Fakultas Teknologi Informasi', programName: 'Teknik Komputer', category: 'Saintek', quota: 65, applicantCount: 1320, estimatedCutoff: 622.0 },
  { id: 'ptn-118', universityName: 'Universitas Andalas', facultyName: 'Fakultas Teknologi Informasi', programName: 'Sistem Informasi', category: 'Saintek', quota: 75, applicantCount: 1540, estimatedCutoff: 628.0 },
  { id: 'ptn-119', universityName: 'Universitas Andalas', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 200, applicantCount: 2480, estimatedCutoff: 606.0 },
  { id: 'ptn-120', universityName: 'Universitas Andalas', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 110, applicantCount: 1940, estimatedCutoff: 618.0 },

  // 25. UNSRI (Universitas Sriwijaya)
  { id: 'ptn-121', universityName: 'Universitas Sriwijaya', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 125, applicantCount: 3340, estimatedCutoff: 695.0 },
  { id: 'ptn-122', universityName: 'Universitas Sriwijaya', facultyName: 'Fakultas Ilmu Komputer', programName: 'Teknik Informatika', category: 'Saintek', quota: 105, applicantCount: 2120, estimatedCutoff: 630.0 },
  { id: 'ptn-123', universityName: 'Universitas Sriwijaya', facultyName: 'Fakultas Teknik', programName: 'Teknik Pertambangan', category: 'Saintek', quota: 85, applicantCount: 1960, estimatedCutoff: 636.0 },
  { id: 'ptn-124', universityName: 'Universitas Sriwijaya', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 220, applicantCount: 2640, estimatedCutoff: 604.0 },
  { id: 'ptn-125', universityName: 'Universitas Sriwijaya', facultyName: 'Fakultas Ekonomi', programName: 'Manajemen', category: 'Soshum', quota: 130, applicantCount: 2180, estimatedCutoff: 614.0 },

  // 26. UNILA (Universitas Lampung)
  { id: 'ptn-126', universityName: 'Universitas Lampung', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 95, applicantCount: 2680, estimatedCutoff: 688.0 },
  { id: 'ptn-127', universityName: 'Universitas Lampung', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 85, applicantCount: 1790, estimatedCutoff: 620.0 },
  { id: 'ptn-128', universityName: 'Universitas Lampung', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 240, applicantCount: 2510, estimatedCutoff: 595.0 },
  { id: 'ptn-129', universityName: 'Universitas Lampung', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 1980, estimatedCutoff: 608.0 },
  { id: 'ptn-130', universityName: 'Universitas Lampung', facultyName: 'FISIP', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 85, applicantCount: 1490, estimatedCutoff: 606.0 },

  // 27. USK (Universitas Syiah Kuala)
  { id: 'ptn-131', universityName: 'Universitas Syiah Kuala', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 100, applicantCount: 2450, estimatedCutoff: 684.0 },
  { id: 'ptn-132', universityName: 'Universitas Syiah Kuala', facultyName: 'FMIPA', programName: 'Informatika', category: 'Saintek', quota: 65, applicantCount: 1380, estimatedCutoff: 612.0 },
  { id: 'ptn-133', universityName: 'Universitas Syiah Kuala', facultyName: 'Fakultas Teknik', programName: 'Teknik Sipil', category: 'Saintek', quota: 110, applicantCount: 1520, estimatedCutoff: 598.0 },
  { id: 'ptn-134', universityName: 'Universitas Syiah Kuala', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 185, applicantCount: 1920, estimatedCutoff: 584.0 },
  { id: 'ptn-135', universityName: 'Universitas Syiah Kuala', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 1740, estimatedCutoff: 596.0 },

  // 28. UNRI (Universitas Riau)
  { id: 'ptn-136', universityName: 'Universitas Riau', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 75, applicantCount: 2290, estimatedCutoff: 686.0 },
  { id: 'ptn-137', universityName: 'Universitas Riau', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 80, applicantCount: 1690, estimatedCutoff: 618.0 },
  { id: 'ptn-138', universityName: 'Universitas Riau', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 170, applicantCount: 1850, estimatedCutoff: 588.0 },
  { id: 'ptn-139', universityName: 'Universitas Riau', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Akuntansi', category: 'Soshum', quota: 120, applicantCount: 1640, estimatedCutoff: 596.0 },
  { id: 'ptn-140', universityName: 'Universitas Riau', facultyName: 'FISIP', programName: 'Ilmu Hubungan Internasional', category: 'Soshum', quota: 75, applicantCount: 1320, estimatedCutoff: 604.0 },

  // 29. UNUD (Universitas Udayana)
  { id: 'ptn-141', universityName: 'Universitas Udayana', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 125, applicantCount: 3120, estimatedCutoff: 696.0 },
  { id: 'ptn-142', universityName: 'Universitas Udayana', facultyName: 'FMIPA', programName: 'Informatika', category: 'Saintek', quota: 75, applicantCount: 1580, estimatedCutoff: 624.0 },
  { id: 'ptn-143', universityName: 'Universitas Udayana', facultyName: 'Fakultas Pariwisata', programName: 'Destinasi Pariwisata', category: 'Soshum', quota: 85, applicantCount: 1390, estimatedCutoff: 608.0 },
  { id: 'ptn-144', universityName: 'Universitas Udayana', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 150, applicantCount: 2240, estimatedCutoff: 618.0 },
  { id: 'ptn-145', universityName: 'Universitas Udayana', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 230, applicantCount: 2490, estimatedCutoff: 604.0 },

  // 30. UNRAM (Universitas Mataram)
  { id: 'ptn-146', universityName: 'Universitas Mataram', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 85, applicantCount: 2180, estimatedCutoff: 682.0 },
  { id: 'ptn-147', universityName: 'Universitas Mataram', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 80, applicantCount: 1520, estimatedCutoff: 610.0 },
  { id: 'ptn-148', universityName: 'Universitas Mataram', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 240, applicantCount: 2280, estimatedCutoff: 580.0 },
  { id: 'ptn-149', universityName: 'Universitas Mataram', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 145, applicantCount: 1840, estimatedCutoff: 592.0 },
  { id: 'ptn-150', universityName: 'Universitas Mataram', facultyName: 'Fakultas Kedokteran', programName: 'Farmasi', category: 'Saintek', quota: 60, applicantCount: 1290, estimatedCutoff: 620.0 },

  // 31. UNMUL (Universitas Mulawarman)
  { id: 'ptn-151', universityName: 'Universitas Mulawarman', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 70, applicantCount: 1840, estimatedCutoff: 678.0 },
  { id: 'ptn-152', universityName: 'Universitas Mulawarman', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 80, applicantCount: 1490, estimatedCutoff: 608.0 },
  { id: 'ptn-153', universityName: 'Universitas Mulawarman', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 150, applicantCount: 1780, estimatedCutoff: 586.0 },
  { id: 'ptn-154', universityName: 'Universitas Mulawarman', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 160, applicantCount: 1540, estimatedCutoff: 576.0 },
  { id: 'ptn-155', universityName: 'Universitas Mulawarman', facultyName: 'Fakultas Farmasi', programName: 'Farmasi', category: 'Saintek', quota: 85, applicantCount: 1320, estimatedCutoff: 612.0 },

  // 32. ULM (Universitas Lambung Mangkurat)
  { id: 'ptn-156', universityName: 'Universitas Lambung Mangkurat', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 95, applicantCount: 2140, estimatedCutoff: 678.0 },
  { id: 'ptn-157', universityName: 'Universitas Lambung Mangkurat', facultyName: 'FMIPA', programName: 'Ilmu Komputer', category: 'Saintek', quota: 60, applicantCount: 1180, estimatedCutoff: 596.0 },
  { id: 'ptn-158', universityName: 'Universitas Lambung Mangkurat', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 180, applicantCount: 1620, estimatedCutoff: 574.0 },
  { id: 'ptn-159', universityName: 'Universitas Lambung Mangkurat', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 135, applicantCount: 1490, estimatedCutoff: 584.0 },
  { id: 'ptn-160', universityName: 'Universitas Lambung Mangkurat', facultyName: 'Fakultas Teknik', programName: 'Teknik Pertambangan', category: 'Saintek', quota: 65, applicantCount: 1210, estimatedCutoff: 602.0 },

  // 33. UNTAN (Universitas Tanjungpura)
  { id: 'ptn-161', universityName: 'Universitas Tanjungpura', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 70, applicantCount: 1760, estimatedCutoff: 674.0 },
  { id: 'ptn-162', universityName: 'Universitas Tanjungpura', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 75, applicantCount: 1340, estimatedCutoff: 598.0 },
  { id: 'ptn-163', universityName: 'Universitas Tanjungpura', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 195, applicantCount: 1680, estimatedCutoff: 570.0 },
  { id: 'ptn-164', universityName: 'Universitas Tanjungpura', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Akuntansi', category: 'Soshum', quota: 130, applicantCount: 1420, estimatedCutoff: 582.0 },
  { id: 'ptn-165', universityName: 'Universitas Tanjungpura', facultyName: 'Fakultas Kedokteran', programName: 'Farmasi', category: 'Saintek', quota: 70, applicantCount: 1250, estimatedCutoff: 606.0 },

  // 34. UNSRAT (Universitas Sam Ratulangi)
  { id: 'ptn-166', universityName: 'Universitas Sam Ratulangi', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 130, applicantCount: 2320, estimatedCutoff: 672.0 },
  { id: 'ptn-167', universityName: 'Universitas Sam Ratulangi', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 90, applicantCount: 1390, estimatedCutoff: 596.0 },
  { id: 'ptn-168', universityName: 'Universitas Sam Ratulangi', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 185, applicantCount: 1640, estimatedCutoff: 576.0 },
  { id: 'ptn-169', universityName: 'Universitas Sam Ratulangi', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 210, applicantCount: 1580, estimatedCutoff: 568.0 },
  { id: 'ptn-170', universityName: 'Universitas Sam Ratulangi', facultyName: 'Fakultas Teknik', programName: 'Arsitektur', category: 'Saintek', quota: 75, applicantCount: 890, estimatedCutoff: 584.0 },

  // 35. UNM (Universitas Negeri Makassar)
  { id: 'ptn-171', universityName: 'Universitas Negeri Makassar', facultyName: 'Fakultas Teknik', programName: 'Pendidikan Teknik Informatika & Komputer', category: 'Saintek', quota: 110, applicantCount: 1940, estimatedCutoff: 608.0 },
  { id: 'ptn-172', universityName: 'Universitas Negeri Makassar', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 120, applicantCount: 2150, estimatedCutoff: 604.0 },
  { id: 'ptn-173', universityName: 'Universitas Negeri Makassar', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 1890, estimatedCutoff: 594.0 },
  { id: 'ptn-174', universityName: 'Universitas Negeri Makassar', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 40, applicantCount: 1320, estimatedCutoff: 672.0 },
  { id: 'ptn-175', universityName: 'Universitas Negeri Makassar', facultyName: 'Fakultas Bahasa dan Sastra', programName: 'Pendidikan Bahasa Inggris', category: 'Soshum', quota: 110, applicantCount: 1480, estimatedCutoff: 586.0 },

  // 36. UNTIRTA (Universitas Sultan Ageng Tirtayasa)
  { id: 'ptn-176', universityName: 'Universitas Sultan Ageng Tirtayasa', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 45, applicantCount: 1720, estimatedCutoff: 686.0 },
  { id: 'ptn-177', universityName: 'Universitas Sultan Ageng Tirtayasa', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 65, applicantCount: 1580, estimatedCutoff: 626.0 },
  { id: 'ptn-178', universityName: 'Universitas Sultan Ageng Tirtayasa', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 190, applicantCount: 2120, estimatedCutoff: 598.0 },
  { id: 'ptn-179', universityName: 'Universitas Sultan Ageng Tirtayasa', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 125, applicantCount: 1960, estimatedCutoff: 608.0 },
  { id: 'ptn-180', universityName: 'Universitas Sultan Ageng Tirtayasa', facultyName: 'FISIP', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 115, applicantCount: 1740, estimatedCutoff: 606.0 },

  // 37. UPN Veteran Jawa Timur
  { id: 'ptn-181', universityName: 'UPN Veteran Jawa Timur', facultyName: 'Fakultas Ilmu Komputer', programName: 'Informatika', category: 'Saintek', quota: 145, applicantCount: 2340, estimatedCutoff: 622.0 },
  { id: 'ptn-182', universityName: 'UPN Veteran Jawa Timur', facultyName: 'Fakultas Ilmu Komputer', programName: 'Sistem Informasi', category: 'Saintek', quota: 120, applicantCount: 1860, estimatedCutoff: 616.0 },
  { id: 'ptn-183', universityName: 'UPN Veteran Jawa Timur', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 165, applicantCount: 2180, estimatedCutoff: 604.0 },
  { id: 'ptn-184', universityName: 'UPN Veteran Jawa Timur', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 140, applicantCount: 1750, estimatedCutoff: 596.0 },
  { id: 'ptn-185', universityName: 'UPN Veteran Jawa Timur', facultyName: 'Fakultas Ilmu Komputer', programName: 'Sains Data', category: 'Saintek', quota: 80, applicantCount: 1290, estimatedCutoff: 618.0 },

  // 38. ITERA (Institut Teknologi Sumatera)
  { id: 'ptn-186', universityName: 'Institut Teknologi Sumatera', facultyName: 'FTI', programName: 'Teknik Informatika', category: 'Saintek', quota: 140, applicantCount: 2240, estimatedCutoff: 612.0 },
  { id: 'ptn-187', universityName: 'Institut Teknologi Sumatera', facultyName: 'FS', programName: 'Sains Data', category: 'Saintek', quota: 75, applicantCount: 1120, estimatedCutoff: 598.0 },
  { id: 'ptn-188', universityName: 'Institut Teknologi Sumatera', facultyName: 'FTIK', programName: 'Arsitektur', category: 'Saintek', quota: 95, applicantCount: 1280, estimatedCutoff: 592.0 },
  { id: 'ptn-189', universityName: 'Institut Teknologi Sumatera', facultyName: 'FTI', programName: 'Teknik Industri', category: 'Saintek', quota: 115, applicantCount: 1490, estimatedCutoff: 596.0 },
  { id: 'ptn-190', universityName: 'Institut Teknologi Sumatera', facultyName: 'FS', programName: 'Farmasi', category: 'Saintek', quota: 95, applicantCount: 1680, estimatedCutoff: 614.0 },

  // 39. ITK (Institut Teknologi Kalimantan)
  { id: 'ptn-191', universityName: 'Institut Teknologi Kalimantan', facultyName: 'FSTI', programName: 'Informatika', category: 'Saintek', quota: 75, applicantCount: 1140, estimatedCutoff: 588.0 },
  { id: 'ptn-192', universityName: 'Institut Teknologi Kalimantan', facultyName: 'FSTI', programName: 'Sistem Informasi', category: 'Saintek', quota: 75, applicantCount: 1080, estimatedCutoff: 584.0 },
  { id: 'ptn-193', universityName: 'Institut Teknologi Kalimantan', facultyName: 'FRTI', programName: 'Teknik Sipil', category: 'Saintek', quota: 85, applicantCount: 1020, estimatedCutoff: 576.0 },
  { id: 'ptn-194', universityName: 'Institut Teknologi Kalimantan', facultyName: 'FRTI', programName: 'Teknik Industri', category: 'Saintek', quota: 75, applicantCount: 980, estimatedCutoff: 578.0 },
  { id: 'ptn-195', universityName: 'Institut Teknologi Kalimantan', facultyName: 'FSTI', programName: 'Ilmu Aktuaria', category: 'Saintek', quota: 50, applicantCount: 640, estimatedCutoff: 582.0 },

  // 40. UIN Syarif Hidayatullah Jakarta
  { id: 'ptn-196', universityName: 'UIN Syarif Hidayatullah Jakarta', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 55, applicantCount: 2140, estimatedCutoff: 694.0 },
  { id: 'ptn-197', universityName: 'UIN Syarif Hidayatullah Jakarta', facultyName: 'FST', programName: 'Teknik Informatika', category: 'Saintek', quota: 65, applicantCount: 1620, estimatedCutoff: 630.0 },
  { id: 'ptn-198', universityName: 'UIN Syarif Hidayatullah Jakarta', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 105, applicantCount: 2290, estimatedCutoff: 632.0 },
  { id: 'ptn-199', universityName: 'UIN Syarif Hidayatullah Jakarta', facultyName: 'FEB', programName: 'Manajemen', category: 'Soshum', quota: 85, applicantCount: 1840, estimatedCutoff: 620.0 },
  { id: 'ptn-200', universityName: 'UIN Syarif Hidayatullah Jakarta', facultyName: 'FISIP', programName: 'Ilmu Hubungan Internasional', category: 'Soshum', quota: 65, applicantCount: 1580, estimatedCutoff: 628.0 },

  // 41. UIN Sunan Kalijaga Yogyakarta
  { id: 'ptn-201', universityName: 'UIN Sunan Kalijaga Yogyakarta', facultyName: 'FST', programName: 'Informatika', category: 'Saintek', quota: 60, applicantCount: 1490, estimatedCutoff: 622.0 },
  { id: 'ptn-202', universityName: 'UIN Sunan Kalijaga Yogyakarta', facultyName: 'FISHUM', programName: 'Psikologi', category: 'Soshum', quota: 90, applicantCount: 1920, estimatedCutoff: 624.0 },
  { id: 'ptn-203', universityName: 'UIN Sunan Kalijaga Yogyakarta', facultyName: 'FISHUM', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 80, applicantCount: 1680, estimatedCutoff: 618.0 },
  { id: 'ptn-204', universityName: 'UIN Sunan Kalijaga Yogyakarta', facultyName: 'FEBI', programName: 'Ekonomi Syariah', category: 'Soshum', quota: 85, applicantCount: 1320, estimatedCutoff: 598.0 },
  { id: 'ptn-205', universityName: 'UIN Sunan Kalijaga Yogyakarta', facultyName: 'Fakultas Syariah dan Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 110, applicantCount: 1540, estimatedCutoff: 602.0 },

  // 42. UIN Sunan Gunung Djati Bandung
  { id: 'ptn-206', universityName: 'UIN Sunan Gunung Djati Bandung', facultyName: 'FST', programName: 'Teknik Informatika', category: 'Saintek', quota: 85, applicantCount: 1860, estimatedCutoff: 620.0 },
  { id: 'ptn-207', universityName: 'UIN Sunan Gunung Djati Bandung', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 110, applicantCount: 2140, estimatedCutoff: 618.0 },
  { id: 'ptn-208', universityName: 'UIN Sunan Gunung Djati Bandung', facultyName: 'FEBI', programName: 'Manajemen', category: 'Soshum', quota: 115, applicantCount: 1890, estimatedCutoff: 608.0 },
  { id: 'ptn-209', universityName: 'UIN Sunan Gunung Djati Bandung', facultyName: 'Fakultas Syariah dan Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 110, applicantCount: 1490, estimatedCutoff: 594.0 },
  { id: 'ptn-210', universityName: 'UIN Sunan Gunung Djati Bandung', facultyName: 'FISIP', programName: 'Ilmu Politik', category: 'Soshum', quota: 80, applicantCount: 1120, estimatedCutoff: 588.0 },

  // 43. UIN Maulana Malik Ibrahim Malang
  { id: 'ptn-211', universityName: 'UIN Maulana Malik Ibrahim Malang', facultyName: 'FKIK', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 45, applicantCount: 1580, estimatedCutoff: 682.0 },
  { id: 'ptn-212', universityName: 'UIN Maulana Malik Ibrahim Malang', facultyName: 'FST', programName: 'Teknik Informatika', category: 'Saintek', quota: 95, applicantCount: 1640, estimatedCutoff: 614.0 },
  { id: 'ptn-213', universityName: 'UIN Maulana Malik Ibrahim Malang', facultyName: 'Fakultas Psikologi', programName: 'Psikologi', category: 'Soshum', quota: 120, applicantCount: 1790, estimatedCutoff: 610.0 },
  { id: 'ptn-214', universityName: 'UIN Maulana Malik Ibrahim Malang', facultyName: 'Fakultas Ekonomi', programName: 'Manajemen', category: 'Soshum', quota: 125, applicantCount: 1620, estimatedCutoff: 602.0 },
  { id: 'ptn-215', universityName: 'UIN Maulana Malik Ibrahim Malang', facultyName: 'FKIK', programName: 'Farmasi', category: 'Saintek', quota: 60, applicantCount: 1340, estimatedCutoff: 622.0 },

  // 44. Politeknik Negeri Bandung (POLBAN)
  { id: 'ptn-216', universityName: 'Politeknik Negeri Bandung', facultyName: 'JTK', programName: 'D4 Teknik Informatika', category: 'Saintek', quota: 64, applicantCount: 1840, estimatedCutoff: 624.0 },
  { id: 'ptn-217', universityName: 'Politeknik Negeri Bandung', facultyName: 'Akuntansi', programName: 'D4 Akuntansi Manajemen Pemerintahan', category: 'Soshum', quota: 64, applicantCount: 1390, estimatedCutoff: 598.0 },
  { id: 'ptn-218', universityName: 'Politeknik Negeri Bandung', facultyName: 'Administrasi Niaga', programName: 'D4 Manajemen Pemasaran', category: 'Soshum', quota: 64, applicantCount: 1280, estimatedCutoff: 594.0 },
  { id: 'ptn-219', universityName: 'Politeknik Negeri Bandung', facultyName: 'Teknik Sipil', programName: 'D4 Teknik Perancangan Jalan & Jembatan', category: 'Saintek', quota: 64, applicantCount: 1120, estimatedCutoff: 592.0 },
  { id: 'ptn-220', universityName: 'Politeknik Negeri Bandung', facultyName: 'Teknik Elektro', programName: 'D4 Teknik Otomasi Industri', category: 'Saintek', quota: 64, applicantCount: 1180, estimatedCutoff: 596.0 },

  // 45. Politeknik Negeri Jakarta (PNJ)
  { id: 'ptn-221', universityName: 'Politeknik Negeri Jakarta', facultyName: 'Teknik Informatika dan Komputer', programName: 'D4 Teknik Informatika', category: 'Saintek', quota: 90, applicantCount: 2140, estimatedCutoff: 618.0 },
  { id: 'ptn-222', universityName: 'Politeknik Negeri Jakarta', facultyName: 'Akuntansi', programName: 'D4 Keuangan dan Perbankan', category: 'Soshum', quota: 90, applicantCount: 1620, estimatedCutoff: 598.0 },
  { id: 'ptn-223', universityName: 'Politeknik Negeri Jakarta', facultyName: 'Administrasi Niaga', programName: 'D4 Bisnis Digital', category: 'Soshum', quota: 60, applicantCount: 1450, estimatedCutoff: 602.0 },
  { id: 'ptn-224', universityName: 'Politeknik Negeri Jakarta', facultyName: 'Teknik Mesin', programName: 'D4 Teknik Manufaktur', category: 'Saintek', quota: 60, applicantCount: 980, estimatedCutoff: 584.0 },
  { id: 'ptn-225', universityName: 'Politeknik Negeri Jakarta', facultyName: 'Teknik Grafika dan Penerbitan', programName: 'D4 Desain Grafis', category: 'Soshum', quota: 60, applicantCount: 1190, estimatedCutoff: 590.0 },

  // 46. UNCEN (Universitas Cenderawasih)
  { id: 'ptn-226', universityName: 'Universitas Cenderawasih', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 60, applicantCount: 1120, estimatedCutoff: 632.0 },
  { id: 'ptn-227', universityName: 'Universitas Cenderawasih', facultyName: 'FMIPA', programName: 'Sistem Informasi', category: 'Saintek', quota: 60, applicantCount: 740, estimatedCutoff: 552.0 },
  { id: 'ptn-228', universityName: 'Universitas Cenderawasih', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 140, applicantCount: 980, estimatedCutoff: 538.0 },
  { id: 'ptn-229', universityName: 'Universitas Cenderawasih', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 110, applicantCount: 890, estimatedCutoff: 545.0 },

  // 47. UNPATTI (Universitas Pattimura)
  { id: 'ptn-230', universityName: 'Universitas Pattimura', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 75, applicantCount: 1380, estimatedCutoff: 646.0 },
  { id: 'ptn-231', universityName: 'Universitas Pattimura', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 180, applicantCount: 1120, estimatedCutoff: 544.0 },
  { id: 'ptn-232', universityName: 'Universitas Pattimura', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 960, estimatedCutoff: 552.0 },
  { id: 'ptn-233', universityName: 'Universitas Pattimura', facultyName: 'FMIPA', programName: 'Ilmu Komputer', category: 'Saintek', quota: 50, applicantCount: 680, estimatedCutoff: 562.0 },

  // 48. UHO (Universitas Halu Oleo)
  { id: 'ptn-234', universityName: 'Universitas Halu Oleo', facultyName: 'Fakultas Kedokteran', programName: 'Pendidikan Dokter', category: 'Saintek', quota: 90, applicantCount: 1940, estimatedCutoff: 668.0 },
  { id: 'ptn-235', universityName: 'Universitas Halu Oleo', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 90, applicantCount: 1260, estimatedCutoff: 582.0 },
  { id: 'ptn-236', universityName: 'Universitas Halu Oleo', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 210, applicantCount: 1580, estimatedCutoff: 558.0 },
  { id: 'ptn-237', universityName: 'Universitas Halu Oleo', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 165, applicantCount: 1490, estimatedCutoff: 568.0 },
  { id: 'ptn-238', universityName: 'Universitas Halu Oleo', facultyName: 'Fakultas Farmasi', programName: 'Farmasi', category: 'Saintek', quota: 95, applicantCount: 1320, estimatedCutoff: 594.0 },

  // 49. UNTAD (Universitas Tadulako)
  { id: 'ptn-239', universityName: 'Universitas Tadulako', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 85, applicantCount: 1860, estimatedCutoff: 666.0 },
  { id: 'ptn-240', universityName: 'Universitas Tadulako', facultyName: 'Fakultas Teknik', programName: 'Teknik Informatika', category: 'Saintek', quota: 95, applicantCount: 1340, estimatedCutoff: 580.0 },
  { id: 'ptn-241', universityName: 'Universitas Tadulako', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 240, applicantCount: 1720, estimatedCutoff: 554.0 },
  { id: 'ptn-242', universityName: 'Universitas Tadulako', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 190, applicantCount: 1580, estimatedCutoff: 564.0 },

  // 50. UNIB (Universitas Bengkulu)
  { id: 'ptn-243', universityName: 'Universitas Bengkulu', facultyName: 'FKIK', programName: 'Kedokteran', category: 'Saintek', quota: 45, applicantCount: 1420, estimatedCutoff: 676.0 },
  { id: 'ptn-244', universityName: 'Universitas Bengkulu', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 70, applicantCount: 1180, estimatedCutoff: 590.0 },
  { id: 'ptn-245', universityName: 'Universitas Bengkulu', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 195, applicantCount: 1620, estimatedCutoff: 568.0 },
  { id: 'ptn-246', universityName: 'Universitas Bengkulu', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 1380, estimatedCutoff: 578.0 },

  // 51. UNJA (Universitas Jambi)
  { id: 'ptn-247', universityName: 'Universitas Jambi', facultyName: 'FKIK', programName: 'Kedokteran', category: 'Saintek', quota: 75, applicantCount: 1980, estimatedCutoff: 678.0 },
  { id: 'ptn-248', universityName: 'Universitas Jambi', facultyName: 'FST', programName: 'Sistem Informasi', category: 'Saintek', quota: 85, applicantCount: 1290, estimatedCutoff: 592.0 },
  { id: 'ptn-249', universityName: 'Universitas Jambi', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 230, applicantCount: 1740, estimatedCutoff: 566.0 },
  { id: 'ptn-250', universityName: 'Universitas Jambi', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 160, applicantCount: 1520, estimatedCutoff: 576.0 },

  // 52. UNIMED (Universitas Negeri Medan)
  { id: 'ptn-251', universityName: 'Universitas Negeri Medan', facultyName: 'FMIPA', programName: 'Ilmu Komputer', category: 'Saintek', quota: 75, applicantCount: 1690, estimatedCutoff: 616.0 },
  { id: 'ptn-252', universityName: 'Universitas Negeri Medan', facultyName: 'Fakultas Ekonomi', programName: 'Manajemen', category: 'Soshum', quota: 110, applicantCount: 1940, estimatedCutoff: 604.0 },
  { id: 'ptn-253', universityName: 'Universitas Negeri Medan', facultyName: 'Fakultas Ekonomi', programName: 'Akuntansi', category: 'Soshum', quota: 95, applicantCount: 1580, estimatedCutoff: 598.0 },
  { id: 'ptn-254', universityName: 'Universitas Negeri Medan', facultyName: 'Fakultas Ilmu Pendidikan', programName: 'Pendidikan Guru Sekolah Dasar', category: 'Soshum', quota: 180, applicantCount: 2450, estimatedCutoff: 586.0 },
  { id: 'ptn-255', universityName: 'Universitas Negeri Medan', facultyName: 'Fakultas Bahasa dan Seni', programName: 'Pendidikan Bahasa Inggris', category: 'Soshum', quota: 110, applicantCount: 1620, estimatedCutoff: 592.0 },

  // 53. UNP (Universitas Negeri Padang)
  { id: 'ptn-256', universityName: 'Universitas Negeri Padang', facultyName: 'Fakultas Teknik', programName: 'Informatika', category: 'Saintek', quota: 90, applicantCount: 1890, estimatedCutoff: 614.0 },
  { id: 'ptn-257', universityName: 'Universitas Negeri Padang', facultyName: 'Fakultas Psikologi dan Kesehatan', programName: 'Psikologi', category: 'Soshum', quota: 125, applicantCount: 2140, estimatedCutoff: 606.0 },
  { id: 'ptn-258', universityName: 'Universitas Negeri Padang', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 115, applicantCount: 1980, estimatedCutoff: 602.0 },
  { id: 'ptn-259', universityName: 'Universitas Negeri Padang', facultyName: 'Fakultas Kedokteran', programName: 'Kedokteran', category: 'Saintek', quota: 40, applicantCount: 1390, estimatedCutoff: 678.0 },
  { id: 'ptn-260', universityName: 'Universitas Negeri Padang', facultyName: 'Fakultas Pariwisata dan Perhotelan', programName: 'D4 Manajemen Perhotelan', category: 'Soshum', quota: 110, applicantCount: 1460, estimatedCutoff: 578.0 },

  // 54. UNSIKA (Universitas Singaperbangsa Karawang)
  { id: 'ptn-261', universityName: 'Universitas Singaperbangsa Karawang', facultyName: 'Fakultas Ilmu Komputer', programName: 'Informatika', category: 'Saintek', quota: 130, applicantCount: 2150, estimatedCutoff: 610.0 },
  { id: 'ptn-262', universityName: 'Universitas Singaperbangsa Karawang', facultyName: 'Fakultas Ilmu Komputer', programName: 'Sistem Informasi', category: 'Saintek', quota: 110, applicantCount: 1740, estimatedCutoff: 604.0 },
  { id: 'ptn-263', universityName: 'Universitas Singaperbangsa Karawang', facultyName: 'Fakultas Ekonomi dan Bisnis', programName: 'Manajemen', category: 'Soshum', quota: 155, applicantCount: 2040, estimatedCutoff: 598.0 },
  { id: 'ptn-264', universityName: 'Universitas Singaperbangsa Karawang', facultyName: 'Fakultas Hukum', programName: 'Ilmu Hukum', category: 'Soshum', quota: 150, applicantCount: 1680, estimatedCutoff: 586.0 },
  { id: 'ptn-265', universityName: 'Universitas Singaperbangsa Karawang', facultyName: 'FISIP', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 115, applicantCount: 1590, estimatedCutoff: 594.0 },

  // 55. UNTIDAR (Universitas Tidar)
  { id: 'ptn-266', universityName: 'Universitas Tidar', facultyName: 'Fakultas Teknik', programName: 'Teknologi Informasi', category: 'Saintek', quota: 75, applicantCount: 1320, estimatedCutoff: 602.0 },
  { id: 'ptn-267', universityName: 'Universitas Tidar', facultyName: 'Fakultas Ekonomi', programName: 'Manajemen', category: 'Soshum', quota: 120, applicantCount: 1540, estimatedCutoff: 590.0 },
  { id: 'ptn-268', universityName: 'Universitas Tidar', facultyName: 'FISIPOL', programName: 'Ilmu Komunikasi', category: 'Soshum', quota: 95, applicantCount: 1380, estimatedCutoff: 588.0 },
  { id: 'ptn-269', universityName: 'Universitas Tidar', facultyName: 'FISIPOL', programName: 'Hukum', category: 'Soshum', quota: 110, applicantCount: 1290, estimatedCutoff: 580.0 },
  { id: 'ptn-270', universityName: 'Universitas Tidar', facultyName: 'Fakultas Ekonomi', programName: 'Akuntansi', category: 'Soshum', quota: 105, applicantCount: 1210, estimatedCutoff: 586.0 },
];
