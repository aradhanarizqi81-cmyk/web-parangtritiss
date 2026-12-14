<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Promo extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'code',
        'name',
        'description',
        'discount_type',
        'discount_value',
        'start_at',
        'end_at',
        'is_active',
        'priority',
        'applies_to',
        'min_purchase',
        'max_discount',
        'created_by',
        'start_date',
        'end_date',
        'status',
        'discount_percent',
        'discount_amount',
    ];

    protected $casts = [
        'discount_type' => 'string',
        'discount_value' => 'decimal:2',
        'start_at' => 'date',
        'end_at' => 'date',
        'is_active' => 'boolean',
        'priority' => 'integer',
        'applies_to' => 'string',
        'min_purchase' => 'decimal:2',
        'max_discount' => 'decimal:2',
        'created_by' => 'integer',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true)
                    ->where('start_at', '<=', now())
                    ->where('end_at', '>=', now());
    }

    /**
     * Promo yang boleh tampil di beranda wisatawan.
     *
     * Berbeda dengan scopeActive(), promo mendatang sengaja tidak dibuang.
     * Semua perbandingan memakai tanggal lengkap WIB agar promo yang melintasi
     * pergantian tahun tidak salah filter akibat timezone UTC aplikasi.
     */
    public function scopePublishable($query)
    {
        return $query->where('is_active', true)
                    ->whereNotNull('start_at')
                    ->whereNotNull('end_at')
                    ->where('end_at', '>=', now('Asia/Jakarta')->toDateString())
                    ->whereColumn('start_at', '<=', 'end_at');
    }
}