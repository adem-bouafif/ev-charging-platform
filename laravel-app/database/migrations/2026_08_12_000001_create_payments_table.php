<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('charging_session_id')->unique()->constrained()->onDelete('cascade');
            $table->foreignUuid('charge_point_id')->constrained()->onDelete('cascade');
            $table->foreignId('tariff_id')->nullable()->constrained()->onDelete('set null');
            $table->string('id_tag')->nullable();          // badge RFID utilisé
            $table->decimal('energie_kwh', 10, 3);         // énergie consommée
            $table->integer('duree_minutes')->default(0);  // durée de la session
            $table->decimal('montant', 10, 2);             // montant total calculé
            $table->string('devise', 3)->default('EUR');
            $table->enum('statut', ['en_attente', 'paye', 'annule'])->default('en_attente');
            $table->timestamp('paye_le')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
