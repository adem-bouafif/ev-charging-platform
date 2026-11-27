<?php

use App\Http\Controllers\Api\AlertController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChargePointController;
use App\Http\Controllers\Api\ChargingSessionController;
use App\Http\Controllers\Api\FirmwareController;
use App\Http\Controllers\Api\MaintenanceController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\RfidBadgeController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\TariffController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\VehicleController;
use App\Http\Controllers\Internal\OcppEventController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Authentification
|--------------------------------------------------------------------------
*/
Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware('auth:api')->group(function () {
    Route::post('/auth/logout',          [AuthController::class, 'logout']);
    Route::get('/auth/me',               [AuthController::class, 'me']);
    Route::put('/auth/profile',          [AuthController::class, 'updateProfile']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);
});

/*
|--------------------------------------------------------------------------
| Bornes
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/charge-points',      [ChargePointController::class, 'index'])->middleware('permission:charge_points.view');
    Route::get('/charge-points/{id}', [ChargePointController::class, 'show'])->middleware('permission:charge_points.view');
    Route::post('/charge-points',     [ChargePointController::class, 'store'])->middleware('permission:charge_points.create');
    Route::put('/charge-points/{id}', [ChargePointController::class, 'update'])->middleware('permission:charge_points.update');
    Route::delete('/charge-points/{id}', [ChargePointController::class, 'destroy'])->middleware('permission:charge_points.delete');
});

/*
|--------------------------------------------------------------------------
| Sessions de recharge
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/sessions',       [ChargingSessionController::class, 'index'])->middleware('permission:sessions.view');
    Route::get('/sessions/stats', [ChargingSessionController::class, 'stats'])->middleware('permission:sessions.view');
    Route::get('/sessions/{id}',  [ChargingSessionController::class, 'show'])->middleware('permission:sessions.view');
});

/*
|--------------------------------------------------------------------------
| Paiements
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/payments',               [PaymentController::class, 'index'])->middleware('permission:payments.view');
    Route::get('/payments/stats',         [PaymentController::class, 'stats'])->middleware('permission:payments.view');
    Route::patch('/payments/{id}/pay',    [PaymentController::class, 'markPaid'])->middleware('permission:payments.manage');
    Route::patch('/payments/{id}/cancel', [PaymentController::class, 'cancel'])->middleware('permission:payments.manage');
});

/*
|--------------------------------------------------------------------------
| Tarification
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/tariffs',                     [TariffController::class, 'index'])->middleware('permission:tariffs.view');
    Route::post('/tariffs',                    [TariffController::class, 'store'])->middleware('permission:tariffs.manage');
    Route::put('/tariffs/{id}',                [TariffController::class, 'update'])->middleware('permission:tariffs.manage');
    Route::delete('/tariffs/{id}',             [TariffController::class, 'destroy'])->middleware('permission:tariffs.manage');
    Route::patch('/charge-points/{id}/tariff', [TariffController::class, 'assignToChargePoint'])->middleware('permission:tariffs.manage');
});

/*
|--------------------------------------------------------------------------
| Alertes
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/alerts',              [AlertController::class, 'index'])->middleware('permission:alerts.view');
    Route::get('/alerts/stats',        [AlertController::class, 'stats'])->middleware('permission:alerts.view');
    Route::get('/alerts/unread-count', [AlertController::class, 'unreadCount'])->middleware('permission:alerts.view');
    Route::patch('/alerts/read-all',   [AlertController::class, 'markAllRead'])->middleware('permission:alerts.view');
    Route::patch('/alerts/{id}/read',  [AlertController::class, 'markRead'])->middleware('permission:alerts.view');
});

/*
|--------------------------------------------------------------------------
| Badges RFID
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/rfid-badges',               [RfidBadgeController::class, 'index'])->middleware('permission:rfid.view');
    Route::post('/rfid-badges',              [RfidBadgeController::class, 'store'])->middleware('permission:rfid.create');
    Route::put('/rfid-badges/{id}',          [RfidBadgeController::class, 'update'])->middleware('permission:rfid.update');
    Route::patch('/rfid-badges/{id}/toggle', [RfidBadgeController::class, 'toggle'])->middleware('permission:rfid.update');
    Route::delete('/rfid-badges/{id}',       [RfidBadgeController::class, 'destroy'])->middleware('permission:rfid.delete');
});

/*
|--------------------------------------------------------------------------
| Maintenance
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/maintenance',                  [MaintenanceController::class, 'index'])->middleware('permission:maintenance.view');
    Route::post('/maintenance',                 [MaintenanceController::class, 'store'])->middleware('permission:maintenance.manage');
    Route::patch('/maintenance/{id}/resolve',   [MaintenanceController::class, 'resolve'])->middleware('permission:maintenance.manage');
    Route::delete('/maintenance/{id}',          [MaintenanceController::class, 'destroy'])->middleware('permission:maintenance.manage');
});

/*
|--------------------------------------------------------------------------
| Véhicules (liés à l'utilisateur connecté)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/vehicles',      [VehicleController::class, 'index']);
    Route::post('/vehicles',     [VehicleController::class, 'store']);
    Route::put('/vehicles/{id}', [VehicleController::class, 'update']);
    Route::delete('/vehicles/{id}', [VehicleController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Firmware
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/firmware-updates',  [FirmwareController::class, 'indexUpdates'])->middleware('permission:firmware.view');
    Route::post('/firmware-updates', [FirmwareController::class, 'storeUpdate'])->middleware('permission:firmware.manage');
    Route::get('/firmware-deployments',  [FirmwareController::class, 'indexDeployments'])->middleware('permission:firmware.view');
    Route::post('/firmware-deployments', [FirmwareController::class, 'storeDeployment'])->middleware('permission:firmware.manage');
});

/*
|--------------------------------------------------------------------------
| Journal d'audit
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/audit-logs',        [AuditLogController::class, 'index'])->middleware('permission:audit.view');
    Route::get('/audit-logs/export', [AuditLogController::class, 'export'])->middleware('permission:audit.export');
});

/*
|--------------------------------------------------------------------------
| Utilisateurs et rôles
|--------------------------------------------------------------------------
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/users',          [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users',         [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{id}',     [UserController::class, 'update'])->middleware('permission:users.update');
    Route::delete('/users/{id}',  [UserController::class, 'destroy'])->middleware('permission:users.delete');
    Route::get('/roles',          [RoleController::class, 'index']);
});

/*
|--------------------------------------------------------------------------
| Routes internes OCPP
|--------------------------------------------------------------------------
*/
Route::prefix('internal/ocpp')->middleware('internal.token')->group(function () {
    Route::post('/boot-notification',    [OcppEventController::class, 'bootNotification']);
    Route::post('/status-notification',  [OcppEventController::class, 'statusNotification']);
    Route::post('/authorize',            [OcppEventController::class, 'authorize']);
    Route::post('/start-transaction',    [OcppEventController::class, 'startTransaction']);
    Route::post('/stop-transaction',     [OcppEventController::class, 'stopTransaction']);
    Route::post('/meter-values',         [OcppEventController::class, 'meterValues']);
});
