import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

// Static JSON import so the config is bundled into the serverless function (no runtime file reads).
const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: process.env['FIREBASE_PROJECT_ID'] || firebaseConfig.projectId,
    });

export const adminAuth = getAuth(adminApp);
