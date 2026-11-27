<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('charging_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('charge_point_id')->constrained()->onDelete('cascade');
            $table->integer('transaction_id')->unique();
            $table->integer('connector_id')->default(1);
            $table->string('id_tag')->nullable();          // badge RFID utilisé
            $table->integer('meter_start')->default(0);    // Wh au démarrage
            $table->integer('meter_stop')->nullable();     // Wh à l'arrêt
            $table->integer('last_meter_value')->nullable(); // dernier relevé OCPP parvenu
            $table->enum('statut', ['en_cours', 'terminee', 'erreur'])->default('en_cours');
            $table->timestamp('debut_charge');
            $table->timestamp('fin_charge')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('charging_sessions');
    }
};
