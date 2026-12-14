<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Snapshot promo pada transaksi.
     *
     * `transactions` sudah memiliki created_at/updated_at dari migration
     * create_transactions_table, jadi timestamps() tidak dipanggil di sini.
     */
    public function up(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->unsignedBigInteger('promo_id')->nullable();
            $table->string('promo_name')->nullable();
            $table->string('promo_discount_type')->nullable();
            $table->decimal('promo_discount_value', 8, 2)->nullable();
            $table->string('promo_applies_to', 20)->nullable();
            $table->decimal('discount_amount', 10, 2)->nullable();
            $table->unsignedInteger('discount_base')->nullable();
            $table->decimal('subtotal_before_discount', 10, 2)->nullable();
            $table->text('discount_detail')->nullable();
            $table->string('promo_skip_reason', 100)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn([
                'promo_id',
                'promo_name',
                'promo_discount_type',
                'promo_discount_value',
                'promo_applies_to',
                'discount_amount',
                'discount_base',
                'subtotal_before_discount',
                'discount_detail',
                'promo_skip_reason',
            ]);
        });
    }
};
