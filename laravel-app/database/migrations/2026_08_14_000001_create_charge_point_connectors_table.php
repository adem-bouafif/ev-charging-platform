<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('charge_point_connectors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('charge_point_id')->constrained('charge_points')->cascadeOnDelete();
            $table->unsignedTinyInteger('numero');
            $table->string('type', 50);
            $table->decimal('puissance_nominale_kw', 8, 2)->nullable()->default(0);
            $table->enum('etat', [
                'Disponible', 'Occupee', 'HorsService', 'Maintenance', 'Deconnectee', 'Defaut',
            ])->default('Disponible');
            $table->timestamps();

            $table->unique(['charge_point_id', 'numero']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('charge_point_connectors');
    }
};
