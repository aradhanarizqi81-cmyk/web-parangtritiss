<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Promo yang ditampilkan di beranda wisatawan.
 *
 * @mixin \App\Models\Promo
 */
class PublicPromoResource extends JsonResource
{
    private const MONTHS = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'Mei',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Agu',
        9 => 'Sep',
        10 => 'Okt',
        11 => 'Nov',
        12 => 'Des',
    ];

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $start = $this->dateParts('start_at');
        $end = $this->dateParts('end_at');
        $isUpcoming = $this->rawDate('start_at') > now('Asia/Jakarta')->toDateString();

        return [
            'name' => $this->name,
            'description' => $this->description,
            'discount_label' => $this->discountLabel(),
            'start_at' => $this->rawDate('start_at'),
            'end_at' => $this->rawDate('end_at'),
            'period_label' => $this->periodLabel($start, $end),
            'display_status' => $isUpcoming ? 'upcoming' : 'ongoing',
            'display_status_label' => $isUpcoming ? 'Segera hadir' : 'Sedang berlangsung',
        ];
    }

    private function rawDate(string $column): ?string
    {
        $value = $this->resource->getRawOriginal($column);

        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d');
        }

        if (! is_string($value)) {
            return null;
        }

        return preg_match('/^(\d{4}-\d{2}-\d{2})(?:[ T]|$)/', $value, $matches) === 1
            ? $matches[1]
            : null;
    }

    /**
     * @return array{year: int, month: int, day: int}|null
     */
    private function dateParts(string $column): ?array
    {
        $value = $this->rawDate($column);

        if ($value === null) {
            return null;
        }

        [$year, $month, $day] = array_map('intval', explode('-', $value));

        return checkdate($month, $day, $year)
            ? ['year' => $year, 'month' => $month, 'day' => $day]
            : null;
    }

    /**
     * @param  array{year: int, month: int, day: int}|null  $start
     * @param  array{year: int, month: int, day: int}|null  $end
     */
    private function periodLabel(?array $start, ?array $end): ?string
    {
        if ($start === null || $end === null) {
            return null;
        }

        return sprintf(
            '%d %s %d – %d %s %d',
            $start['day'],
            self::MONTHS[$start['month']],
            $start['year'],
            $end['day'],
            self::MONTHS[$end['month']],
            $end['year'],
        );
    }

    private function discountLabel(): ?string
    {
        $type = $this->resource->getRawOriginal('discount_type');
        $value = $this->resource->getRawOriginal('discount_value');

        if (! is_string($type) || $value === null || ! is_numeric($value)) {
            return null;
        }

        if ($type === 'percent') {
            return 'Diskon '.$this->formatNumber((float) $value).'%';
        }

        if ($type === 'fixed') {
            return 'Potongan Rp '.number_format((float) $value, 0, ',', '.');
        }

        return null;
    }

    /**
     * Format angka tanpa nol di belakang koma, tetapi tidak menghilangkan nol
     * signifikan pada bilangan bulat seperti 20 atau 100.
     */
    private function formatNumber(float $value): string
    {
        return rtrim(rtrim(number_format($value, 2, '.', ''), '0'), '.');
    }
}
