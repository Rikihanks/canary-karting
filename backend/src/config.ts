import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: parseInt(process.env.PORT || '3001', 10),
    enableV3: process.env.ENABLE_V3 === 'true',
    oneSignalAppId: process.env.ONESIGNAL_APP_ID || '',
    oneSignalApiKey: process.env.ONESIGNAL_API_KEY || '',
    oneSignalTestPlayerId: process.env.ONESIGNAL_TEST_PLAYER_ID || '',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID || 'canary-karting',
    // Solo para desarrollo local: deja pasar sin token como admin. Nunca activo por defecto.
    authDevBypass: process.env.AUTH_DEV_BYPASS === 'true',
    // Emails de administradores separados por comas; se siembran en la tabla admins al arrancar.
    adminEmails: (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map(e => e.trim().toLowerCase())
        .filter(Boolean),
};
