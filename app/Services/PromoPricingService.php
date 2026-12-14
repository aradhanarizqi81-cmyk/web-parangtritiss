<?php

namespace App\Services;

use App\Models\Promo;
use Illuminate\Support\Collection;

class PromoPricingService
{
    /**
     * Hitung diskon dan harga akhir untuk satu transaksi.
     *
     * Semua keputusan promo diambil dari data yang sudah tersimpan: tanggal
     * kunjungan dipakai untuk eligibility, bukan tanggal pembuatan booking.
     *
     * @param  array{
     *     visit_date: string,
     *     visitor_count: int,
     *     visitor_total: int,
     *     vehicle_total: int,
     *     visitor_unit_tariff: int,
     *     subtotal_before_discount: int
     * }  $context
     * @return array{
     *     discount_amount: int,
     *     final_total: int,
     *     promo_id: int|null,
     *     promo_name: string|null,
     *     promo_discount_type: string|null,
     *     promo_discount_value: float|null,
     *     promo_applies_to: string|null,
     *     discount_base: int,
     *     subtotal_before_discount: int,
     *     promo_skip_reason: string|null,
     *     discount_detail: string,
     * }
     */
    public function calculate(array $context): array
    {
        $visitDate = (string) $context['visit_date'];
        $visitorTotal = max(0, (int) $context['visitor_total']);
        $vehicleTotal = max(0, (int) $context['vehicle_total']);
        $subtotalBeforeDiscount = max(0, (int) $context['subtotal_before_discount']);

        // whereDate dipakai agar perbandingan tetap benar baik kolom DATE di
        // MySQL maupun nilai tanggal yang Eloquent simpan sebagai datetime di
        // SQLite saat test.
        $candidates = Promo::query()
            ->where('is_active', true)
            ->whereDate('start_at', '<=', $visitDate)
            ->whereDate('end_at', '>=', $visitDate)
            ->get();

        if ($candidates->isEmpty()) {
            return $this->rejected(
                $subtotalBeforeDiscount,
                'no_active_promo',
                'Tanpa promo untuk tanggal kunjungan ini',
            );
        }

        /** @var Collection<int, array{promo: Promo, base: int, applies_to: string}> $eligible */
        $eligible = collect();
        $sawMinPurchaseFailure = false;

        foreach ($candidates as $promo) {
            $appliesTo = $promo->applies_to ?: 'all';
            $base = $this->discountBase($appliesTo, $visitorTotal, $vehicleTotal, $subtotalBeforeDiscount);

            if ($base <= 0) {
                continue;
            }

            $minPurchase = $promo->min_purchase !== null ? (float) $promo->min_purchase : 0.0;

            if ($minPurchase > 0 && $base < $minPurchase) {
                $sawMinPurchaseFailure = true;

                continue;
            }

            $eligible->push([
                'promo' => $promo,
                'base' => $base,
                'applies_to' => $appliesTo,
            ]);
        }

        if ($eligible->isEmpty()) {
            return $this->rejected(
                $subtotalBeforeDiscount,
                $sawMinPurchaseFailure ? 'min_purchase_not_met' : 'no_eligible_promo',
                $sawMinPurchaseFailure
                    ? 'Promo tidak berlaku: minimal pembelian belum terpenuhi'
                    : 'Promo tidak berlaku untuk transaksi ini',
            );
        }

        // Prioritas tertinggi menang. Jika sama, nilai diskon terbesar yang
        // menang, lalu id terkecil sebagai tie-breaker yang deterministik.
        $selected = $eligible
            ->sort(function (array $a, array $b): int {
                $priority = (int) ($b['promo']->priority ?? 0) <=> (int) ($a['promo']->priority ?? 0);

                if ($priority !== 0) {
                    return $priority;
                }

                $value = (float) ($b['promo']->discount_value ?? 0) <=> (float) ($a['promo']->discount_value ?? 0);

                if ($value !== 0) {
                    return $value;
                }

                return (int) $a['promo']->id <=> (int) $b['promo']->id;
            })
            ->first();

        /** @var Promo $promo */
        $promo = $selected['promo'];
        $base = (int) $selected['base'];
        $appliesTo = (string) $selected['applies_to'];
        $discountType = $promo->discount_type ?: 'percent';
        $value = (float) ($promo->discount_value ?? 0);
        $baseLabel = $this->baseLabel($appliesTo);

        if ($discountType === 'percent') {
            $discount = $base * $value / 100;

            // max_discount memakai satuan persen yang sama dengan discount_value.
            // 20.00 berarti plafon 20% dari basis diskon, bukan Rp20.
            $maxPercent = $promo->max_discount !== null ? (float) $promo->max_discount : 0.0;

            if ($maxPercent > 0) {
                $discount = min($discount, $base * $maxPercent / 100);
            }

            $capText = $maxPercent > 0
                ? ', maks. '.$this->formatNumber($maxPercent).'%'
                : '';
            $detail = sprintf(
                'Diskon %s%% dari %s%s',
                $this->formatNumber($value),
                $baseLabel,
                $capText,
            );
        } else {
            // max_discount sengaja tidak dipakai untuk promo nominal.
            $discount = min($value, $base);
            $detail = sprintf(
                'Potongan Rp %s dari %s',
                number_format($discount, 0, ',', '.'),
                $baseLabel,
            );
        }

        $discount = (int) min(max(0, $discount), $base);

        return [
            'discount_amount' => $discount,
            'final_total' => max(0, $subtotalBeforeDiscount - $discount),
            'promo_id' => (int) $promo->id,
            'promo_name' => (string) $promo->name,
            'promo_discount_type' => $discountType,
            'promo_discount_value' => $value,
            'promo_applies_to' => $appliesTo,
            'discount_base' => $base,
            'subtotal_before_discount' => $subtotalBeforeDiscount,
            'promo_skip_reason' => null,
            'discount_detail' => $detail.' → Rp '.number_format($discount, 0, ',', '.'),
        ];
    }

    /**
     * @return array{
     *     discount_amount: int,
     *     final_total: int,
     *     promo_id: null,
     *     promo_name: null,
     *     promo_discount_type: null,
     *     promo_discount_value: null,
     *     promo_applies_to: null,
     *     discount_base: int,
     *     subtotal_before_discount: int,
     *     promo_skip_reason: string,
     *     discount_detail: string
     * }
     */
    private function rejected(int $subtotal, string $reason, string $detail): array
    {
        return [
            'discount_amount' => 0,
            'final_total' => $subtotal,
            'promo_id' => null,
            'promo_name' => null,
            'promo_discount_type' => null,
            'promo_discount_value' => null,
            'promo_applies_to' => null,
            'discount_base' => 0,
            'subtotal_before_discount' => $subtotal,
            'promo_skip_reason' => $reason,
            'discount_detail' => $detail,
        ];
    }

    private function discountBase(
        string $appliesTo,
        int $visitorTotal,
        int $vehicleTotal,
        int $subtotalBeforeDiscount,
    ): int {
        return match ($appliesTo) {
            'ticket' => $visitorTotal,
            'vehicle' => $vehicleTotal,
            default => $subtotalBeforeDiscount,
        };
    }

    private function baseLabel(string $appliesTo): string
    {
        return match ($appliesTo) {
            'ticket' => 'subtotal tiket',
            'vehicle' => 'subtotal kendaraan',
            default => 'subtotal transaksi',
        };
    }

    private function formatNumber(float $value): string
    {
        return rtrim(rtrim(number_format($value, 2, '.', ''), '0'), '.');
    }
}
