<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('firmware_updates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('version');
            $table->text('description')->nullable();
            $table->text('release_notes')->nullable();
            $table->string('file_path');
            $table->string('file_hash')->nullable(); // SHA256 or MD5 for integrity
            $table->unsignedBigInteger('file_size')->nullable(); // in bytes
            $table->enum('status', ['Draft', 'Available', 'Deprecated', 'Archived'])->default('Draft');
            $table->timestamp('released_at')->nullable();
            $table->timestamp('created_at');
            $table->timestamp('updated_at');
        });

        Schema::create('firmware_deployments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('charge_point_id')->constrained('charge_points')->cascadeOnDelete();
            $table->foreignUuid('firmware_update_id')->constrained('firmware_updates')->cascadeOnDelete();
            $table->enum('status', ['Pending', 'In Progress', 'Completed', 'Failed', 'Rolled Back'])->default('Pending');
            $table->text('error_message')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamp('created_at');
            $table->timestamp('updated_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('firmware_deployments');
        Schema::dropIfExists('firmware_updates');
    }
};
