# AI Usage

Dokumen ini mencatat bantuan AI yang diketahui dari pengerjaan MiniShop. Kontribusi yang tidak diketahui secara spesifik tidak diasumsikan.

## Tools

- **OpenAI Codex** digunakan untuk melanjutkan tahap integrasi dan finalisasi, meninjau integrasi dan QA, memperbaiki target sentuh UI, serta menyusun dokumentasi.
- **Claude** digunakan untuk membantu pengerjaan MiniShop berdasarkan prompt proyek di bawah. Bagian kode spesifik yang dibantu Claude tidak dirinci di dokumentasi ini.

## Contoh Prompt

Prompt proyek yang diberikan:

> Bertindaklah sebagai Senior Full Stack Developer, Software Architect, UI/UX Designer, dan Quality Assurance Engineer yang berpengalaman membangun aplikasi web production-ready.
>
> Tugasmu adalah membangun aplikasi bernama **MiniShop**, yaitu aplikasi e-commerce sederhana yang memiliki fitur Product Catalog, Shopping Cart, Checkout, Product Management, dan Order Management.
>
> Project ini merupakan technical test untuk posisi Developer. Prioritaskan kualitas kode, fungsionalitas, arsitektur yang baik, keamanan, konsistensi database, dan tampilan profesional. Jangan hanya membuat prototype atau UI statis. Semua fitur utama harus berfungsi dan terhubung dengan backend serta database.
>
> Gunakan React, TypeScript, Vite, Tailwind CSS, dan Laravel dengan MySQL. Pisahkan frontend dan backend ke direktori berbeda. Kerjakan secara bertahap, mulai dari perencanaan dan setup, database, backend API, frontend customer, frontend admin, integrasi dan QA, lalu finalisasi.

## Bagian yang Dibantu AI pada Sesi Codex

- Pemeriksaan route API, service checkout, response resource, migration, seeder, dan test suite yang sudah ada.
- Penyesuaian ukuran target sentuh dan cursor UI pada pagination, quantity selector, navigasi, dan beberapa aksi halaman.
- Pemeriksaan backend tests, frontend production build, dan lint.
- Penyusunan README proyek dan dokumentasi penggunaan AI.

Perubahan dan dokumentasi tetap perlu ditinjau oleh pemilik proyek. Verifikasi click-through browser serta pemeriksaan responsive manual belum dilakukan pada sesi Codex ini.
