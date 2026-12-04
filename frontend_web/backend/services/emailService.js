const getGoogleAccessToken = async () => {
    const clientId = String(process.env.GMAIL_CLIENT_ID || '').trim();
    const clientSecret = String(process.env.GMAIL_CLIENT_SECRET || '').trim();
    const refreshToken = String(process.env.GMAIL_REFRESH_TOKEN || '').trim();
    if (!clientId || !clientSecret || !refreshToken) {
        throw new Error('La integración OAuth de Gmail no está configurada');
    }

    let response;
    try {
        response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                refresh_token: refreshToken,
                grant_type: 'refresh_token'
            })
        });
    } catch (error) {
        console.error('Error de conexión al solicitar el token OAuth de Google:', error);
        throw error;
    }

    if (!response.ok) {
        const responseBody = await response.text();
        console.error('Google rechazó la solicitud de token OAuth:', {
            status: response.status,
            response: responseBody
        });
        throw new Error(`Google OAuth respondió con HTTP ${response.status}`);
    }

    const tokenData = await response.json();
    if (!tokenData.access_token) {
        throw new Error('Google OAuth no devolvió un token de acceso');
    }
    return tokenData.access_token;
};

const encodeMimeHeader = (value) => `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;

const sendPasswordResetCode = async (email, code) => {
    const from = String(process.env.MAIL_FROM || '').trim();
    if (!from || /[\r\n]/.test(from) || /[\r\n]/.test(email)) {
        throw new Error('El remitente o destinatario del correo no es válido');
    }

    const accessToken = await getGoogleAccessToken();
    const htmlContent = `
        <div style="font-family:Arial,sans-serif;color:#251818;max-width:560px;margin:0 auto;padding:24px">
            <h1 style="color:#8b0000;font-size:22px">Restablece tu contraseña</h1>
            <p>Usa este código para crear una nueva contraseña en Sporting Club:</p>
            <p style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#8b0000">${code}</p>
            <p>El código vence en 15 minutos. Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
        </div>
    `;
    const message = [
        `From: Sporting Club <${from}>`,
        `To: ${email}`,
        `Subject: ${encodeMimeHeader('Código para restablecer tu contraseña - Sporting Club')}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(htmlContent, 'utf8').toString('base64')
    ].join('\r\n');
    const raw = Buffer.from(message, 'utf8').toString('base64url');

    let response;
    try {
        response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ raw })
        });
    } catch (error) {
        console.error('Error de conexión con Gmail API:', error);
        throw error;
    }

    if (!response.ok) {
        const responseBody = await response.text();
        console.error('Gmail API rechazó el correo de recuperación:', {
            status: response.status,
            response: responseBody
        });
        throw new Error(`Gmail API respondió con HTTP ${response.status}`);
    }
};

module.exports = { sendPasswordResetCode };
