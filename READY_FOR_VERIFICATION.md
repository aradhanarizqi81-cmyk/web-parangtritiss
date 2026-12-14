# Ready for Verification

## How to Verify Each Feature

### 1. Routes
```bash
cd D:\laragon\www\web-parangtritis
php artisan route:list 2>&1 | grep -E "promo|crowd|admin|crowd-status"
# Expected routes:
# GET|HEAD /api/promos/active                      -> App\Http\Controllers\Api\V1\Admin\PromoController@active
# GET|HEAD /api/admin/promos/{promo}              -> App\Http\Controllers\Api\V1\Admin\PromoController@show (if exists)
# GET|HEAD /api/admin/promos                       -> App\Http\Controllers\Api\V1\Admin\PromoController@index
# POST /api/admin/promos                          -> App\Http\Controllers\Api\V1\Admin\PromoController@store
# PUT|PATCH /api/admin/promos/{promo}             -> App\Http\Controllers\Api\V1\Admin\PromoController@update
# DELETE /api/admin/promos/{promo}                -> App\Http\Controllers\Api\V1\Admin\PromoController@destroy
# GET|HEAD /api/admin/crowd                       -> App\Http\Controllers\Api\V1\Admin\CrowdController@index
# GET|HEAD /api/crowd-status                      -> App\Http\Controllers\Api\CrowdStatusController@index
```

### 2. Migrations Status
```bash
php artisan migrate:status
# Expected to see:
# [ ] 2026_11_17_003_add_promo_fields     | 2026_11_17_003_add_promo_fields .. DONE
# [ ] 2026_11_17_005_create_crowd_settings_table | 2026_11_17_005_create_crowd_settings_table .. DONE
# [x] 2026_11_16_100626_create_promos_table | 2026_11_16_100626_create_promos_table ..
```

### 3. API Tests

#### Promo Active (Public)
```bash
curl -X GET "http://localhost/api/v1/promos/active"
# Should return only active promos (using scopeActive)
```

#### Crowd Status (Public, Cached 60s)
```bash
curl -X GET "http://localhost/api/crowd-status"
# Expected JSON: {"level":"sepi","label":"Sepi","updated_at":"2026-..."}
# Refresh twice, should show same result (cached)
```

#### Crowd Admin
```bash
curl -X GET "http://localhost/api/admin/crowd"
# Expected JSON: {"kapasitas":1000,"hadir":0,"persen":0,"level":"sepi","batas_sepi":40,"batas_ramai":75}
```

#### Non-Admin Access Denied
```bash
# Generate token for non-admin user, try:
curl -X POST "http://localhost/api/admin/promos" -H "Authorization: Bearer <non-admin-token>"
# Should return 403
```

### 4. UI Verification
1. Buka `/admin/promos` di browser
2. Cek sidebar ada menu "Promo" di antara "Kendaraan" dan "Identitas"
3. Cek halaman load dengan data promo dari API
4. Coba form add promo dengan input invalid (akan menampilkan error validation)
5. Cek dashboard utama ada card "Status Keramaian" di baris atas
6. Cek warna badge berubah sesuai level (hijau/kuning/merah)

### 5. Database Verification
```bash
# Check promos table has new columns
php artisan tinker --execute="
\$cols = Illuminate\Support\Facades\Schema::getColumnListing('promos');
echo implode(', ', \$cols);
"
# Should include: discount_type, discount_value, start_at, end_at, is_active, priority, applies_to, min_purchase, max_discount, deleted_at

# Check crowd_settings table exists
php artisan tinker --execute="
echo Illuminate\Support\Facades\Schema::hasTable('crowd_settings') ? 'exists' : 'not found';
"
# Should print: exists