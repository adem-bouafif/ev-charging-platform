<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rfid_badges', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();           // le tag RFID transmis par la borne
            $table->string('libelle')->nullable();      // nom lisible (ex: "Badge Jean Dupont")
            $table->foreignUuid('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->boolean('actif')->default(true);    // peut être désactivé sans suppression
            $table->timestamp('expire_le')->nullable(); // expiration optionnelle
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rfid_badges');
    }
};
