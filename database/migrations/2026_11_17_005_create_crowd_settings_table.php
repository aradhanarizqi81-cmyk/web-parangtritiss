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
        Schema::create('crowd_settings', function (Blueprint $table) {
            $table->id();
            $table->integer('kapasitas_harian')->default(1000);
            $table->integer('batas_sepi')->default(40);     // persen
            $table->integer('batas_ramai')->default(75);    // persen, harus > batas_sepi dan <= 100
            $table->timestamps();

            // Ensure constraint: batas_sepi < batas_ramai <= 100
            // Handled at application level since MySQL check constraints have limitations
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('crowd_settings');
    }
};