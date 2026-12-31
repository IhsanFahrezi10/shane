export const profile = {
  brand: "MyBabyShane",
  name: "Ihsan Fahrezi",
  tagline: "Righty Tighty, Lefty Loosey",
  location: "Medan, North Sumatera",
  bio: "Fresh graduate Teknik Informatika USU yang fokus di web development dan database management.",
  skills: ["Web Developing", "Database Management", "IT Support & Helpdesk"],
  techStack: ["React", "Next.js", "TypeScript", "Vue", "Laravel", "PHP", "Tailwind CSS", "PostgreSQL", "MySQL", "Git"],

  experiences: [
    {
      type: "Internship",
      items: [
        {
          title: "Information Technology Intern — PT Alliance Consumer Product",
          year: "2026",
          desc: "Internship as Information Technology Intern at PT Alliance Consumer Product.",
          certImage: "/experiences/alliance.png",
          certFile: "/certificates/alliance-cert.png", // ← foto sertif asli
        },
        {
          title: "MBKM Internship — Bank Syariah Indonesia",
          year: "2024",
          desc: "Certified Internship Program (Magang Bersertifikat Kampus Merdeka) at Bank Syariah Indonesia.",
          certImage: "/experiences/bsi.png",
          certFile: "/certificates/bsi-cert.png",
        },
        {
          title: "Field Work Practice — PT Telekomunikasi Indonesia",
          year: "2025",
          desc: "Field Work Practice (PKL) in the Government Service division.",
          certImage: "/experiences/pkl-telkom.png",
          certFile: "/certificates/telkom-cert.png",
        },
      ],
    },
    {
      type: "Organization",
      items: [
        {
          title: "Head of Secretarial Division — HIMTI",
          year: "2025/2026",
          desc: "Informatics Engineering Student Association. Led the secretarial division of the organization.",
          certImage: "/experiences/ketua-sekret.png",
          certFile: "/certificates/himti-kabid-cert.png",
        },
        {
          title: "Member of Organizational Management Division — HIMTI",
          year: "2024/2025",
          desc: "Informatics Engineering Student Association. Contributed to the organizational management division.",
          certImage: "/experiences/manajemen-organisasi.png",
          certFile: "/certificates/himti-anggota-cert.png",
        },
      ],
    },
  ],

  projects: [
    {
      title: "Sistem Manajemen Informasi Mesjid Nurul Iman Bahapal",
      desc: "Sistem informasi berbasis web untuk mengelola data jamaah, jadwal kegiatan, keuangan, dan inventaris Mesjid Nurul Iman Bahapal.",
      year: "2026",
      tech: ["PHP", "MySQL", "Tailwind CSS"],
      image: "/projects/masjid-nurul-iman.png",
      link: "https://mesjidnuruliman.infinityfreeapp.com/",
    },
    {
      title: "Order Mahasyik",
      desc: "Aplikasi pemesanan online untuk mempermudah proses order, pembayaran, dan pelacakan pesanan secara real-time.",
      year: "2026",
      tech: ["React", "Node.js", "Tailwind CSS"],
      image: "/projects/order-mahasyik.png",
      link: "https://mahaasyik-resto-one.vercel.app/",
    },
    {
      title: "Alliance Daily Report",
      desc: "Portal update laporan magang harian untuk internal PT Alliance Consumer Product. Fitur meliputi input laporan harian, tracking progress, dan rekap otomatis untuk supervisor.",
      year: "2026",
      tech: ["TypeScript", "PostgreSQL", "Tailwind CSS"],
      image: "/projects/alliance-daily-report.png",
      link: "https://alliance-daily-report.vercel.app/",
    },
    {
      title: "Alliance Workspace",
      desc: "Portal internal perusahaan untuk PT Alliance Consumer Products Indonesia dengan modul Digital Visitor Log, Role-Based Access Control (RBAC), pengajuan IT Form, dan manajemen dokumen IT SOP.",
      year: "2026",
      tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
      image: "/projects/alliance-workspace.png",
      link: "https://alliance-workspace-nine.vercel.app/",
    },
    {
      title: "Order Coffee Day",
      desc: "Sistem pemesanan kafe berbasis QR code per meja yang dilengkapi dashboard kasir, manajemen meja otomatis, serta fitur cetak dan unduh struk transaksi.",
      year: "2026",
      tech: ["Next.js", "TypeScript", "Tailwind CSS"],
      image: "/projects/coffee-day.png",
      link: "https://order-coffee-day.vercel.app/",
    },
    {
      title: "Kuesioner Praktikum Asam Basa",
      desc: "Aplikasi web kuesioner interaktif untuk evaluasi dan rekap data praktikum kimia materi asam basa secara digital yang terintegrasi dengan Google Apps Script.",
      year: "2026",
      tech: ["React", "TypeScript", "Google Apps Script", "Tailwind CSS"],
      image: "/projects/praktikum-asam-basa.png",
      link: "https://praktikum-asam-basa.vercel.app/",
    },
  ],

  certificates: [
    {
      title: "Siswa Tersertifikasi Gemini",
      issuer: "Google for Education",
      year: "2026",
      image: "/certificates/gemini-student.png",
    },
    {
      title: "Pengajar Tersertifikasi Gemini",
      issuer: "Google for Education",
      year: "2026",
      image: "/certificates/gemini-teacher.png",
    },
    {
      title: "AI Fluency for Small Businesses",
      issuer: "PayPal · Anthropic",
      year: "2025",
      image: "/certificates/ai-fluency.png",
    },
    {
      title: "MongoDB Data Modeling Path",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-data-modeling.png",
    },
    {
      title: "MongoDB Indexes",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-indexes.png",
    },
    {
      title: "Modeling Data Relationships",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-relationships.png",
    },
    {
      title: "MongoDB Indexes II",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-indexes-2.png",
    },
    {
      title: "Schema Design Anti Patterns",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-anti-patterns.png",
    },
    {
      title: "Schema Design Patterns",
      issuer: "MongoDB",
      year: "2025",
      image: "/certificates/mongodb-patterns.png",
    },
  ],
  running: {
    eyebrow: "Catch Me",
    headline: "On The Track",
    strava: "#",
    stats: [],
    photos: [
      { title: "Run 01", image: "/running/run-1.png" },
      { title: "Run 02", image: "/running/run-2.png" },
      { title: "Run 03", image: "/running/run-3.png" },
      { title: "Run 04", image: "/running/run-4.png" },
      { title: "Run 05", image: "/running/run-5.png" },
      { title: "Run 06", image: "/running/run-6.png" },
      { title: "Run 07", image: "/running/run-7.png" },
    ],
  },

  spotify: {
    eyebrow: "On Repeat",
    headline: "Heavy Rotation",
    profileUrl: "https://open.spotify.com/user/f3anhi8r0bny6pp0k1up9vxsg",
    modes: [
      {
        key: "coding",
        label: "Coding",
        vibe: "Late Night Build",
        tracks: [
          {
            title: "Let It Happen",
            artist: "Tame Impala",
            trackId: "2X485T9Z5Ly0xyaghN73ed",
            url: "https://open.spotify.com/track/2X485T9Z5Ly0xyaghN73ed",
          },
          {
            title: "Bad Habit",
            artist: "Steve Lacy",
            trackId: "4k6Uh1HXdhtusDW5y8Gbvy",
            url: "https://open.spotify.com/track/4k6Uh1HXdhtusDW5y8Gbvy",
          },
          {
            title: "Earrings",
            artist: "Malcolm Todd",
            trackId: "0eAuGrXyGFYwur9ARUe7LJ",
            url: "https://open.spotify.com/track/0eAuGrXyGFYwur9ARUe7LJ",
          },
          {
            title: "Hanya Untuk-Mu",
            artist: "Ten2Five",
            trackId: "6nvGrb4m89DNunTWOVHtaI",
            url: "https://open.spotify.com/track/6nvGrb4m89DNunTWOVHtaI",
          },
          {
            title: "Bad Blood",
            artist: "Taylor Swift",
            trackId: "0TvQLMecTE8utzoNmvXRbK",
            url: "https://open.spotify.com/track/0TvQLMecTE8utzoNmvXRbK",
          },
        ],
      },
      {
        key: "runnin",
        label: "Runnin",
        vibe: "Easy Run",
        tracks: [
          {
            title: "LEGACY",
            artist: "PIXY",
            trackId: "2jwpT2tPlP8HYVpFXfZMqM",
            url: "https://open.spotify.com/track/2jwpT2tPlP8HYVpFXfZMqM",
          },
          {
            title: "WE ON GO",
            artist: "BIA",
            trackId: "01vCzM84c5JLSkG2iXC9VZ",
            url: "https://open.spotify.com/track/01vCzM84c5JLSkG2iXC9VZ",
          },
          {
            title: "Heads Will Roll",
            artist: "Yeah Yeah Yeahs, A-Trak",
            trackId: "5qGIfWDRdyO67LCTqA2sEn",
            url: "https://open.spotify.com/track/5qGIfWDRdyO67LCTqA2sEn",
          },
          {
            title: "Do I Wanna Know",
            artist: "Arctic Monkeys",
            trackId: "5FVd6KXrgO9B3JPmC8OPst",
            url: "https://open.spotify.com/track/5FVd6KXrgO9B3JPmC8OPst",
          },
          {
            title: "No Pole",
            artist: "Don Toliver",
            trackId: "0eaVIYo2zeOaGJeqZ5TwYz",
            url: "https://open.spotify.com/track/0eaVIYo2zeOaGJeqZ5TwYz",
          },
        ],
      },
    ],
  },

  cv: "",

  socials: {
    github: "https://github.com/IhsanFahrezi10",
    linkedin: "https://www.linkedin.com/in/ihsan-fahrezi-lubis-/",
    instagram: "https://www.instagram.com/fahreziihsann/",
    email: "mailto:ihsanfahrezi23@gmail.com",
  },
};
