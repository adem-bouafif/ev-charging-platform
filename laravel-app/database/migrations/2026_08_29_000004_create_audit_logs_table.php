<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullableOnDelete();
            $table->string('action'); // create, read, update, delete, login, logout
            $table->string('model_type')->nullable(); // e.g., ChargePoint, User, Payment
            $table->uuid('model_id')->nullable(); // e.g., the ID of the updated resource
            $table->text('old_values')->nullable(); // JSON of previous values
            $table->text('new_values')->nullable(); // JSON of new values
            $table->string('ip_address')->nullable();
            $table->string('user_agent')->nullable();
            $table->timestamp('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
