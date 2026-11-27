<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tariffs', function (Blueprint $table) {
            $table->id();
            $table->string('nom');
            $table->text('description')->nullable();
            $table->decimal('prix_kwh', 8, 4);           // €/kWh
            $table->decimal('prix_minute', 8, 4)->default(0); // €/min (optionnel)
            $table->decimal('frais_demarrage', 8, 4)->default(0); // frais fixes par session
            $table->string('devise', 3)->default('EUR');
            $table->boolean('actif')->default(true);
            $table->timestamps();
        });

        // Pivot borne <-> tarif (une borne peut avoir un tarif)
        Schema::table('charge_points', function (Blueprint $table) {
            $table->foreignId('tariff_id')->nullable()->after('etat')
                ->constrained('tariffs')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('charge_points', function (Blueprint $table) {
            $table->dropForeignIdFor(\App\Models\Tariff::class);
            $table->dropColumn('tariff_id');
        });
        Schema::dropIfExists('tariffs');
    }
};
