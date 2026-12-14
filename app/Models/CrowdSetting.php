<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CrowdSetting extends Model
{
    protected $table = 'crowd_settings';

    protected $fillable = [
        'kapasitas_harian',
        'batas_sepi',
        'batas_ramai',
    ];

    protected $casts = [
        'kapasitas_harian' => 'integer',
        'batas_sepi' => 'integer',
        'batas_ramai' => 'integer',
    ];

    protected $dates = [
        'created_at',
        'updated_at',
    ];

    public static function getSettings()
    {
        return self::orderBy('id', 'desc')->first();
    }

    public function isValid()
    {
        return $this->batas_sepi < $this->batas_ramai && $this->batas_ramai <= 100;
    }
}