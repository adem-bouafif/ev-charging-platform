<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('marque');
            $table->string('modele');
            $table->string('immatriculation')->unique();
            $table->enum('type_connecteur', ['CCS', 'Type2', 'CHAdeMO', 'AC', 'DC'])->default('Type2');
            $table->decimal('capacite_batterie', 6, 2)->nullable(); // kWh
            $table->string('couleur')->nullable();
            $table->string('annee')->nullable();
            $table->text('notes')->nullable();
            $table->enum('statut', ['Actif', 'Inactif', 'Archived'])->default('Actif');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicles');
    }
};
