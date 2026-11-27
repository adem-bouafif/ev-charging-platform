<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('charge_points', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('nom');
            $table->string('reference')->unique();
            $table->string('numero_serie')->unique();
            $table->string('modele');
            $table->string('fabricant');
            $table->string('adresse')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('version_firmware')->nullable();
            $table->enum('version_ocpp', ['1.6', '2.0.1'])->default('1.6');
            $table->unsignedTinyInteger('nombre_connecteurs')->default(1);
            $table->decimal('puissance', 8, 2)->nullable(); // kW
            $table->enum('etat', [
                'Disponible', 'Occupee', 'HorsService', 'Maintenance', 'Deconnectee', 'Defaut',
            ])->default('Deconnectee');
            $table->timestamp('dernier_heartbeat')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('charge_points');
    }
};
