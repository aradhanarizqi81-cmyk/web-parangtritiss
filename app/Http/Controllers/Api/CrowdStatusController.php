<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Visitor;
use App\Models\Transaction;
use App\Models\CrowdSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class CrowdStatusController extends Controller
{
    /**
     * Get crowd status for public display.
     * 
     * Cached for 60 seconds. Only returns level and label, no raw numbers.
     */
    public function index(): JsonResponse
    {
        $cacheKey = 'crowd_status_public';
        $cached = Cache::remember($cacheKey, 60, function () {
            $settings = CrowdSetting::getSettings();
            $kapasitas = $settings?->kapasitas_harian ?? 1000;

            // Get today's check-ins
            $jumlahHadir = (int) DB::table('transaction_checkins')
                ->whereDate('checked_in_at', today())
                ->sum('visitor_count_checked_in');

            $persen = $kapasitas > 0 ? round(($jumlahHadir / $kapasitas) * 100) : 0;

            $level = $this->determineCrowdLevel($persen, $settings?->batas_sepi ?? 40, $settings?->batas_ramai ?? 75);

            $labels = [
                'sepi' => ['label' => 'Sepi', 'icon' => '⛺', 'color' => 'green'],
                'lumayan_ramai' => ['label' => 'Lumayan Ramai', 'icon' => '👥', 'color' => 'amber'],
                'sangat_ramai' => ['label' => 'Sangat Ramai', 'icon' => '🔥', 'color' => 'red'],
            ];

            return [
                'level' => $level,
                'label' => $labels[$level] ?? ['label' => 'Tidak Diketahui', 'icon' => '❓', 'color' => 'gray'],
                'persen' => $persen,
                'hadir' => $jumlahHadir,
                'kapasitas' => $kapasitas,
            ];
        });

        $data = $cached;

        // Return only level and label as per spec (read-only, public)
        return response()->json([
            'level' => $data['level'],
            'label' => $data['label'],
            'updated_at' => now(),
        ]);
    }

    /**
     * Determine crowd level with hysteresis.
     */
    private function determineCrowdLevel(int $persen, int $bataSepi, int $bataRamai): string
    {
        if ($persen >= $bataRamai) {
            return 'sangat_ramai';
        }
        elseif ($persen >= 40) {
            return 'lumayan_ramai';
        }
        else {
            return 'sepi';
        }
    }
}