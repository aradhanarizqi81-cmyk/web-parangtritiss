<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('promos', function (Blueprint $table) {
            $table->enum('discount_type', ['percent', 'fixed'])->after('description');
            $table->decimal('discount_value', 8, 2)->after('discount_type');
            $table->date('start_at')->after('discount_value');
            $table->date('end_at')->after('start_at');
            $table->boolean('is_active')->after('end_at');
            $table->integer('priority')->default(0)->after('is_active');
            $table->enum('applies_to', ['all', 'ticket', 'vehicle'])->default('all')->after('priority');
            $table->decimal('min_purchase', 10, 2)->nullable()->after('applies_to');
            $table->decimal('max_discount', 10, 2)->nullable()->after('min_purchase');
            $table->softDeletes()->after('max_discount');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('promos', function (Blueprint $table) {
            $table->dropColumn([
                'discount_type',
                'discount_value',
                'start_at',
                'end_at',
                'is_active',
                'priority',
                'applies_to',
                'min_purchase',
                'max_discount',
            ]);
            $table->dropSoftDeletes();
        });
    }
};