# Implementation Plan: Promo Management & Crowd Indicator

## LANGKAH 0 - Fixed: PromoController Error
**Status: RESOLVED**
- Ran `php artisan route:clear` and `composer dump-autoload`
- The PromoController class exists at `app/Http/Controllers/Api/V1/Admin/PromoController.php`
- Namespace is correct: `App\Http\Controllers\Api\V1\Admin`
- The "Target class does not exist" error was caused by stale autoload cache

**Files affected:**
- `composer.json` - autoload optimization (already configured)
- `routes/api.php` - promo routes already exist

## LANGKAH 1 - Fitur Manajemen Promo (Admin Sidebar)
**Menambah menu "Promo" di sidebar admin, di bawah "Kendaraan" dan di atas "Identitas"**

**Current sidebar links:**
```
Dashboard | Kunjungan | Transaksi | Kendaraan | Identitas | Logout
```

**Target sidebar links:**
```
Dashboard | Kunjungan | Transaksi | Kendaraan | **Promo** | Identitas | Logout
```

**Files to modify:**
- `frontend/src/components/admin/AdminSidebar.tsx` - add Promo link between Kendaraan and Identitas

## LANGKAH 2 - Skema Data (Database Migration)
**Update tabel `promos` dan buat tabel `promo_logs`**

**New `promos` table schema:**
| Field | Type | Description |
|-------|------|-------------|
| id | bigInteger (auto-increment) | Primary key |
| code | string (unique) | Promo code |
| name | string | Promo name |
| description | text (nullable) | Description |
| discount_type | enum ('percent','fixed') | Type of discount |
| discount_value | decimal | Discount value (1-100 for percent, >0 for fixed) |
| start_at | date | Start period |
| end_at | date | End period |
| is_active | boolean | Active status |
| priority | integer | Priority for conflict resolution |
| applies_to | enum ('all','ticket','vehicle') | What promo applies to |
| min_purchase | decimal (nullable) | Minimum purchase requirement |
| max_discount | decimal (nullable) | Max discount for percent type |
| created_by | integer | Creator (admin ID) |
| timestamps | - | created_at, updated_at |
| softDeletes | - | deleted_at |

**New `promo_logs` table schema:**
| Field | Type | Description |
|-------|------|-------------|
| id | bigInteger (auto-increment) | Primary key |
| promo_id | integer | FK to promos |
| admin_id | integer | FK to users |
| action | enum (create,update,delete,toggle) | Action type |
| old_values | json (nullable) | Previous state |
| new_values | json (nullable) | New state |
| created_at | timestamp | Log creation time |

**Files to create:**
- `database/migrations/2026_11_17_001_create_promos_table.php` - Updated promo migration
- `database/migrations/2026_11_17_002_create_promo_logs_table.php` - New promo_logs migration

## LANGKAH 3 - Aturan Backend
**Semua endpoint writes hanya untuk role admin lewat middleware/policy**

**Validation rules (FormRequest):**
- persen 1-100
- nominal > 0
- end_at > start_at
- nama wajib

**Hapus = soft delete. Simpan snapshot di transaksi saat checkout.**

**Perhitungan harga HANYA di backend.**

**Zona waktu Asia/Jakarta untuk start_at/end_at.**

**Prioritas: promo dengan priority tertinggi, bila sama ambil potongan terbesar.**

**Endpoint publik read-only: GET /api/promos/active**

**Audit log setiap create/update/delete/toggle.**

**Files to create/modify:**
- `app/Http/Requests/Admin/PromoRequest.php` - Updated validation
- `app/Http/Controllers/Api/V1/Admin/PromoController.php` - Full rewrite with policies
- `app/Policies/PromoPolicy.php` - New policy file
- `routes/api.php` - Add GET /api/promos/active route

## LANGKAH 4 - Output yang Diminta
**Files to create:**
1. `database/migrations/2026_11_17_001_create_promos_table.php`
2. `database/migrations/2026_11_17_002_create_promo_logs_table.php`
3. `app/Policies/PromoPolicy.php`
4. Updated `app/Http/Requests/Admin/PromoRequest.php`
5. Updated `app/Http/Controllers/Api/V1/Admin/PromoController.php`
6. Updated `routes/api.php` (add active endpoint)
7. `frontend/src/components/admin/AdminSidebar.tsx` (add Promo menu)
8. `frontend/src/app/admin/promos/[page].tsx` - Admin promo page
9. `frontend/src/lib/reports/server.ts` - API functions (fetch, create, update, delete promos)
10. `frontend/src/lib/api/types.ts` - Type extensions

**Files to modify:**
- `app/Models/Promo.php` - Update fillable and casts
- `frontend/src/lib/reports/types.ts` - Update Promo type

## LANGKAH 5 - Indikator Keramaian
**Tabel `crowd_settings` dan endpoint**

**`crowd_settings` table:**
| Field | Type | Description |
|-------|------|-------------|
| id | bigInteger (auto-increment) | Primary key |
| kapasitas_harian | int | Daily capacity |
| batas_sepi | int | Sepi threshold (%) |
| batas_ramai | int | Ramai threshold (%) |
| created_at/updated_at | timestamps | |

**Hysteresis:** Naik level di batas, turun level hanya bila sudah 5% di bawah batas.

**Endpoints:**
- `GET /api/admin/crowd` - Admin: jumlah hadir, kapasitas, persen, level
- `GET /api/crowd-status` - Publik, read-only, cached 60 detik: hanya level dan label

**Files to create:**
1. `database/migrations/2026_11_17_003_create_crowd_settings_table.php`
2. `app/Http/Controllers/Api/V1/Admin/CrowdController.php`
3. `app/Http/Controllers/Api/CrowdStatusController.php`
4. `app/Policies/CrowdPolicy.php`

**Files to modify (Frontend):**
1. `frontend/src/components/admin/AdminSidebar.tsx` - Add "Status Keramaian" card
2. `frontend/src/app/admin/page.tsx` - Update dashboard with crowd status card
3. `frontend/src/lib/reports/server.ts` - Add fetchCrowdStatus function
4. `frontend/src/components/ui/badge.tsx` - Ensure WCAG contrast

**Priority order for implementation:**
1. LANGKAH 0 (already done)
2. LANGKAH 1 - Sidebar menu (quickest win)
3. LANGKAH 2 - Database migrations
4. LANGKAH 3 - Backend controller, policy, requests
5. LANGKAH 4 - Frontend pages and integration
6. LANGKAH 5 - Crowd indicator (last)