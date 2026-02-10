import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
    constructor(private configService: ConfigService) { }

    onModuleInit() {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
                clientEmail: this.configService.get<string>('FIREBASE_CLIENT_EMAIL'),
                privateKey: this.configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n'),
            }),
        });
    }

    async sendFireAlert(
        fcmToken: string,
        fireData: { fireId: string; latitude: string; longitude: string; type: string; size: string }
    ) {
        const message = {
            token: fcmToken,
            notification: {
                title: '🚨 Nuevo incendio reportado',
                body: `${fireData.type} - ${fireData.size} detectado cerca`,
            },
            data: {
                fireId: fireData.fireId,
                latitude: fireData.latitude,
                longitude: fireData.longitude,
                type: fireData.type,
                size: fireData.size,
                action: 'open_fire_detail',
            },
        };

        try {
            const messageId = await admin.messaging().send(message);
            return { success: true, messageId, token: fcmToken, isInvalid: false };
        } catch (error: any) {
            const errorCode = error?.errorInfo?.code;
            const isInvalidToken = errorCode === 'messaging/registration-token-not-registered';
            console.error(`[Firebase] Error sending to token ${fcmToken}:`, errorCode, error.message);
            // Retorna éxito=false pero no lanza error para que no interrumpa el flujo
            return { success: false, error: errorCode, token: fcmToken, isInvalid: isInvalidToken };
        }
    }
}