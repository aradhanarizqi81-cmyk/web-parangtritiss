<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicPromoResource;
use App\Models\Promo;
use Illuminate\Http\JsonResponse;

class PublicPromoController extends Controller
{
    /**
     * Daftar promo yang layak ditampilkan ke wisatawan.
     *
     * Endpoint ini sengaja berada di luar grup auth:sanctum. Hanya field
     * publik yang dikembalikan oleh resource; CRUD tetap milik admin.
     */
    public function index(): JsonResponse
    {
        $today = now('Asia/Jakarta')->toDateString();

        $promos = Promo::publishable()
            ->orderByRaw('CASE WHEN start_at <= ? THEN 0 ELSE 1 END', [$today])
            ->orderByDesc('priority')
            ->orderBy('start_at')
            ->get();

        return PublicPromoResource::collection($promos)->response();
    }
}
