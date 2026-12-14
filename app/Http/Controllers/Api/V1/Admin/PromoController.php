<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PromoRequest;
use App\Models\AuditLog;
use App\Models\Promo;
use App\Policies\PromoPolicy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $this->authorize('viewAny', Promo::class);

        $promos = Promo::latest()->get();

        return response()->json([
            'data' => $promos,
        ]);
    }

    /**
     * Store a newly created promo.
     */
    public function store(PromoRequest $request): JsonResponse
    {
        $this->authorize('create', Promo::class);

        $data = $request->validated();

        // Ensure discount_type and discount_value are mutually exclusive
        if ($data['discount_type'] ?? null) {
            if ($data['discount_type'] === 'percent') {
                $data['discount_value'] = number_format((float)$data['discount_value'], 2, '.', '');
                $data['discount_amount'] = null;
            } elseif ($data['discount_type'] === 'fixed') {
                $data['discount_percent'] = null;
                $data['discount_value'] = (float)$data['discount_value'];
            }
        }

        // Set default is_active to false if not provided
        if (!isset($data['is_active'])) {
            $data['is_active'] = false;
        }

        $promo = Promo::create($this->syncLegacyColumns($data));

        return response()->json([
            'data' => $promo,
            'message' => 'Promo berhasil dibuat.',
        ], 201);
    }

    /**
     * Update a promo.
     */
    public function update(PromoRequest $request, Promo $promo): JsonResponse
    {
        $this->authorize('update', $promo);

        $data = $request->validated();

        // Ensure discount_type and discount_value are mutually exclusive
        if (isset($data['discount_type'])) {
            if ($data['discount_type'] === 'percent') {
                $data['discount_amount'] = null;
            } elseif ($data['discount_type'] === 'fixed') {
                $data['discount_percent'] = null;
            }
        }

        $promo->update($this->syncLegacyColumns($data));

        return response()->json([
            'data' => $promo,
            'message' => 'Promo berhasil diupdate.',
        ]);
    }

    /**
     * Remove the resource.
     */
    public function destroy(Promo $promo): JsonResponse
    {
        $this->authorize('delete', $promo);

        // Soft delete - save snapshot before deleting
        $snapshot = [
            'promo_id' => $promo->id,
            'nama_promo' => $promo->name,
            'nilai_diskon' => $promo->discount_type === 'percent'
                ? $promo->discount_value.'%'
                : $promo->discount_value.' (nominal)',
            'potongan' => $promo->discount_type === 'percent'
                ? null
                : $promo->max_discount ?? null,
        ];

        AuditLog::record(auth()->user(), 'promo.deleted', $promo, [
            'old_values' => $snapshot,
        ]);

        $promo->delete();

        return response()->json([
            'message' => 'Promo berhasil dihapus.',
        ]);
    }

    /**
     * Get active promos for public display.
     */
    public function active(): JsonResponse
    {
        $this->authorize('viewAny', Promo::class);

        $promos = Promo::active()
            ->get();

        return response()->json([
            'data' => $promos,
        ]);
    }

    /**
     * The original promos migration left start_date/end_date NOT NULL without
     * a default, and the admin dashboard still reads the legacy discount and
     * status columns. Mirror the current fields into those columns on write.
     */
    private function syncLegacyColumns(array $data): array
    {
        if (array_key_exists('start_at', $data)) {
            $data['start_date'] = $data['start_at'];
        }

        if (array_key_exists('end_at', $data)) {
            $data['end_date'] = $data['end_at'];
        }

        if (array_key_exists('is_active', $data)) {
            $data['status'] = $data['is_active'] ? 'active' : 'inactive';
        }

        $type = $data['discount_type'] ?? null;
        $value = $data['discount_value'] ?? null;

        if ($type !== null && $value !== null) {
            $data['discount_percent'] = $type === 'percent' ? $value : null;
            $data['discount_amount'] = $type === 'fixed' ? $value : null;
        }

        return $data;
    }
}