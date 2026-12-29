AW METHOD — instalación

1. Crea un proyecto en Firebase.
2. En Authentication > Sign-in method, activa Google.
3. Crea Firestore Database.
4. En Project settings > General > Your apps, copia la configuración web y reemplaza firebaseConfig en index.html.
5. Instala Firebase CLI y ejecuta firebase login.
6. Desde esta carpeta ejecuta firebase init functions firestore. Selecciona JavaScript, Node 20 y usa los archivos incluidos.
7. En Authentication, crea/inicia la cuenta Google administradora y copia su UID.
8. En functions/.env crea:
   ADMIN_UID=PEGA_AQUI_EL_UID_ADMIN
9. Despliega:
   firebase deploy --only functions,firestore:rules
10. Publica index.html en Firebase Hosting o un hosting HTTPS.

Las licencias se guardan en Firestore y se validan en Cloud Functions. La primera cuenta que reclama una licencia queda vinculada. Solo ADMIN_UID puede crear licencias.
IMPORTANTE: No pegues credenciales privadas en el HTML. La configuración web de Firebase no es una contraseña; protege los datos con reglas y funciones.

Nota: los perfiles consultan datos públicos de Roblox. Los juegos y grupos que se crean desde esta maqueta se guardan solo durante la sesión del navegador; para persistencia real hace falta añadir almacenamiento autenticado. La URL de servidor solo intenta abrir la instancia; Roblox puede impedir unirse si el Job ID expiró, el servidor está lleno o no tienes acceso.
