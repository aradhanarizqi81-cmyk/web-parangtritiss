<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Promo;
use App\Models\Visitor;
use App\Models\Transaction;
use App\Models\CrowdSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class CrowdController extends Controller
{
    /**
     * Get crowd status for admin dashboard.
     */
    public function index(): JsonResponse
    {
        $settings = CrowdSetting::getSettings();

        $kapasitasHariIni = $settings?->kapasitas_harian ?? 1000;
        $bataSepi = $settings?->batas_sepi ?? 40;
        $bataRamai = $settings?->batas_ramai ?? 75;

        // Get today's check-in count
        $jumlahHadir = (int) DB::table('transaction_checkins')
            ->whereDate('checked_in_at', today())
            ->sum('visitor_count_checked_in');

        // Calculate percentage
        $persen = $kapasitasHariIni > 0 ? round(($jumlahHadir / $kapasitasHariIni) * 100) : 0;

        // Determine level with hysteresis
        $level = $this->determineCrowdLevel($persen, $bataSepi, $bataRamai);

        return response()->json([
            'kapasitas' => $kapasitasHariIni,
            'hadir' => $jumlahHadir,
            'tersedia' => max(0, $kapasitasHariIni - $jumlahHadir),
            'persen' => $persen,
            'level' => $level,
            'batas_sepi' => $bataSepi,
            'batas_ramai' => $bataRamai,
        ]);
    }

    /**
     * Determine crowd level with hysteresis.
     * - Naik level di batas_ramai
     * - Turun level hanya bila sudah 5% di bawah batas_sepi
     */
    private function determineCrowdLevel(int $persen, int $bataSepi, int $bataRamai): string
    {
        // Use cache for hysteresis state
        $cacheKey = 'crowd_level_hysteresis_' . auth()->id() ?? 'guest';
        $lastLevel = cache([], function () use ($cacheKey) {
            return cache()->get($cacheKey);
        });

        // Naik level: >= batas_ramai
        if ($persen >= $bataRamai) {
            $level = 'sangat_ramai';
            cache()->forever($cacheKey, 'sangat_ramai');
            return $level;
        }

        // Middle range: lumayan_ramai
        if ($persen >= 40) {
            $level = 'lumayan_ramai';
            // Only turun if 5% below batas_sepi
            if ($lastLevel === 'sangat_ramai' && $persen < $bataRamai - 5) {
                $level = 'lumayan_ramai';
            }
            if ($lastLevel === 'lumayan_ramai' && $persen < $bataSepi - 5) {
                $level = 'sepi';
                cache()->forever($cacheKey, 'sepi');
            }
            return $level;
        }

        // Sepi: < 40%
        $level = 'sepi';
        // Only turun if already sepi and 5% below batas_sepi
        if ($lastLevel === 'sepi') {
            // Already at sepi level, maintain
        } elseif ($lastLevel === 'lumayan_ramai' && $persen < $bataSepi - 5) {
            $level = 'sepi';
            cache()->forever($cacheKey, 'sepi');
        }

        cache()->forever($cacheKey, $level);

        return $level;
    }
}