<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5; }
        .card { background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { color: #6366f1; margin: 0; font-size: 28px; }
        .header p { color: #666; margin: 5px 0 0 0; font-size: 14px; }
        .content { margin: 20px 0; line-height: 1.6; }
        .button {
            display: inline-block;
            background: linear-gradient(135deg, #6366f1, #8b5cf6);
            color: white;
            padding: 12px 30px;
            border-radius: 5px;
            text-decoration: none;
            font-weight: bold;
            margin: 20px 0;
        }
        .button:hover {
            opacity: 0.9;
        }
        .warning {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 10px;
            margin: 20px 0;
            border-radius: 4px;
            font-size: 13px;
            color: #856404;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="card">
            <div class="header">
                <h1>⚡ EV Charge Platform</h1>
                <p>Réinitialiser votre mot de passe</p>
            </div>

            <div class="content">
                <p>Bonjour {{ $user->name }},</p>

                <p>Vous avez demandé une réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour continuer :</p>

                <div style="text-align: center;">
                    <a href="{{ $resetUrl }}" class="button">Réinitialiser mon mot de passe</a>
                </div>

                <p>Ou copiez ce lien dans votre navigateur :</p>
                <p style="word-break: break-all; background: #f5f5f5; padding: 10px; border-radius: 4px; font-size: 12px;">
                    {{ $resetUrl }}
                </p>

                <div class="warning">
                    ⏰ <strong>Important :</strong> Ce lien est valable pendant 1 heure. Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.
                </div>

                <p>Si vous avez des questions, contactez notre équipe support.</p>

                <p>Cordialement,<br>
                <strong>L'équipe EV Charge Platform</strong></p>
            </div>

            <div class="footer">
                <p>© {{ date('Y') }} EV Charge Platform. Tous droits réservés.</p>
            </div>
        </div>
    </div>
</body>
</html>
