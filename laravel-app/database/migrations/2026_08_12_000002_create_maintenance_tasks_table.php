<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('charge_point_id')->constrained('charge_points')->cascadeOnDelete();
            $table->string('titre');
            $table->text('description')->nullable();
            $table->enum('priorite', ['Faible', 'Moyenne', 'Haute', 'Urgente'])->default('Moyenne');
            $table->enum('statut', ['Ouverte', 'EnCours', 'Resolu', 'Annulee'])->default('Ouverte');
            $table->timestamp('date_echeance')->nullable();
            $table->string('assigned_to')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_tasks');
    }
};
