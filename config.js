// =====================================================================
// config.js — lo ÚNICO que cambia entre un cliente y otro.
// Restaurante Juquila (comida campestre)
// =====================================================================
const BUSINESS_NAME = 'Restaurante Juquila';
const BUSINESS_PHONE = '744 353 0411';
const BUSINESS_HOURS = '';
const BUSINESS_SLOGAN = 'Comida campestre';

// Consola de Firebase > Configuración del proyecto > Tus apps > SDK
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA62K0surGjYVvhB9ZTAjzb_h-ML_oDAJE",
  authDomain: "restaurante-9bb07.firebaseapp.com",
  projectId: "restaurante-9bb07",
  storageBucket: "restaurante-9bb07.firebasestorage.app",
  messagingSenderId: "385838515758",
  appId: "1:385838515758:web:c1017a8cf896ff9fed81bf"
};
const FIRESTORE_ROOM_DOC = 'restaurante-juquila';

// Seguridad:
//  AUTH_ENABLED: el personal debe iniciar sesión (Firebase Authentication, correo + contraseña).
//  SPLIT_PRIVATE_DATA: ventas, meseras y clave del admin pasan a un documento privado.
const AUTH_EMAIL_DOMAIN = 'juquila.mx';
const AUTH_ENABLED = true;
const SPLIT_PRIVATE_DATA = true;

try { document.title = BUSINESS_NAME + ' - Punto de Venta'; } catch (e) {}
