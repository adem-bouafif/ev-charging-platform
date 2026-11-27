<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignUuid('charge_point_id')->constrained()->onDelete('cascade');
            $table->string('type');           // ex: etat_defaut, etat_hors_service, deconnexion
            $table->string('message');        // message lisible
            $table->string('etat_precedent')->nullable();
            $table->string('etat_nouveau');
            $table->boolean('lue')->default(false);
            $table->timestamp('resolue_le')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('alerts');
    }
};
