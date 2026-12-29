const {onCall,HttpsError}=require("firebase-functions/v2/https");
const {initializeApp}=require("firebase-admin/app");
const {getFirestore,FieldValue}=require("firebase-admin/firestore");
const crypto=require("crypto");
initializeApp();
const db=getFirestore();
const ADMIN_UID=process.env.ADMIN_UID;
function normalize(s){return String(s||"").trim().toUpperCase()}
function generate(){return "AWM-"+crypto.randomBytes(2).toString("hex")+"-"+crypto.randomBytes(2).toString("hex")+"-"+crypto.randomBytes(2).toString("hex").toUpperCase()}
exports.verifyLicense=onCall(async(req)=>{
  if(!req.auth)throw new HttpsError("unauthenticated","Inicia sesión primero.");
  const code=normalize(req.data?.license);
  if(!/^AWM-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(code))throw new HttpsError("invalid-argument","Formato de licencia incorrecto.");
  const ref=db.collection("licenses").doc(code);
  const result=await db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(!snap.exists||snap.data().active!==true)throw new HttpsError("not-found","Licencia inválida o desactivada.");
    const data=snap.data();
    if(data.boundUid&&data.boundUid!==req.auth.uid)throw new HttpsError("permission-denied","Esta licencia ya está vinculada a otra cuenta.");
    if(!data.boundUid)tx.update(ref,{boundUid:req.auth.uid,boundEmail:req.auth.token.email||null,claimedAt:FieldValue.serverTimestamp()});
    return true;
  });
  return {valid:result,isAdmin:Boolean(ADMIN_UID&&req.auth.uid===ADMIN_UID)};
});
exports.createLicense=onCall(async(req)=>{
  if(!req.auth||!ADMIN_UID||req.auth.uid!==ADMIN_UID)throw new HttpsError("permission-denied","No tienes permisos de administrador.");
  let code=normalize(req.data?.license);
  if(code&&!/^AWM-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/.test(code))throw new HttpsError("invalid-argument","Usa el formato AWM-XXXX-XXXX-XXXX.");
  if(!code){for(let i=0;i<8;i++){const candidate=generate();const ref=db.collection("licenses").doc(candidate);const snap=await ref.get();if(!snap.exists){code=candidate;break;}}}
  if(!code)throw new HttpsError("resource-exhausted","No se pudo generar una licencia. Intenta de nuevo.");
  const ref=db.collection("licenses").doc(code);
  await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(snap.exists)throw new HttpsError("already-exists","Esa licencia ya existe.");tx.create(ref,{active:true,boundUid:null,boundEmail:null,createdAt:FieldValue.serverTimestamp(),createdBy:req.auth.uid});});
  return {license:code};
});