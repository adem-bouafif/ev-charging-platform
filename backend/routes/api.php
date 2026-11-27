<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChargePointController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Internal\OcppEventController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentification
|--------------------------------------------------------------------------
*/
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
});

/*
|--------------------------------------------------------------------------
| Bornes (protégées par permission)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/charge-points', [ChargePointController::class, 'index'])->middleware('permission:charge_points.view');
    Route::get('/charge-points/{id}', [ChargePointController::class, 'show'])->middleware('permission:charge_points.view');
    Route::post('/charge-points', [ChargePointController::class, 'store'])->middleware('permission:charge_points.create');
    Route::put('/charge-points/{id}', [ChargePointController::class, 'update'])->middleware('permission:charge_points.update');
    Route::delete('/charge-points/{id}', [ChargePointController::class, 'destroy'])->middleware('permission:charge_points.delete');
});

/*
|--------------------------------------------------------------------------
| Utilisateurs et rôles (protégés par permission, gestion admin)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{id}', [UserController::class, 'update'])->middleware('permission:users.update');
    Route::delete('/users/{id}', [UserController::class, 'destroy'])->middleware('permission:users.delete');
    Route::get('/roles', [RoleController::class, 'index']);
});

/*
|--------------------------------------------------------------------------
| Routes internes (appelées uniquement par le serveur OCPP Node.js)
|--------------------------------------------------------------------------
| Protégées par un token partagé (middleware "internal.token"),
| PAS par l'auth utilisateur JWT.
*/
Route::prefix('internal/ocpp')->middleware('internal.token')->group(function () {
    Route::post('/boot-notification', [OcppEventController::class, 'bootNotification']);
    Route::post('/status-notification', [OcppEventController::class, 'statusNotification']);
    Route::post('/authorize', [OcppEventController::class, 'authorize']);
    Route::post('/start-transaction', [OcppEventController::class, 'startTransaction']);
    Route::post('/stop-transaction', [OcppEventController::class, 'stopTransaction']);
    Route::post('/meter-values', [OcppEventController::class, 'meterValues']);
});