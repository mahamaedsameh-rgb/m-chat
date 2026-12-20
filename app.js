import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "PASTE_YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};
const firebaseConfigured = !Object.values(firebaseConfig).some(v => String(v).includes("YOUR_") || String(v).startsWith("PASTE_"));
let auth = null, recaptchaVerifier = null, confirmationResult = null;
if (firebaseConfigured) {
  const firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
}

const $ = (id) => document.getElementById(id);
const chats = [
  {id:"sara",name:"سارة",letter:"س",preview:"إزيك؟ عامل إيه 💙",color:"linear-gradient(135deg,#ec7bb8,#774bd2)",messages:[{text:"هاي! عامل إيه؟ 💙",mine:false,time:"3:20 م"},{text:"الحمد لله، كله تمام 😎",mine:true,time:"3:21 م"}]},
  {id:"omar",name:"عمر",letter:"ع",preview:"😂😂",color:"linear-gradient(135deg,#e5a34b,#b94e32)",messages:[{text:"شوفت الماتش؟ 😂",mine:false,time:"2:48 م"}]},
  {id:"friends",name:"شلة الصحاب",letter:"ش",preview:"الجروب جاهز 🔥",color:"linear-gradient(135deg,#26b99b,#1766b8)",messages:[{text:"الجروب جاهز يا شباب 🔥",mine:false,time:"1:15 م"}]}
];
let activeId = null;
let userPhone = localStorage.getItem("mchat_phone") || "";
const now = () => new Date().toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit"});
function renderList(filter=""){
  $("chatList").innerHTML="";
  chats.filter(c=>c.name.includes(filter)).forEach(c=>{
    const el=document.createElement("div"); el.className="chat-item"+(c.id===activeId?" active":"");
    el.innerHTML=`<div class="avatar" style="background:${c.color}">${c.letter}</div><div class="chat-meta"><b></b><small></small></div><span class="chat-time">الآن</span>`;
    el.querySelector("b").textContent=c.name; el.querySelector("small").textContent=c.preview;
    el.onclick=()=>openChat(c.id); $("chatList").appendChild(el);
  });
}
function openChat(id){
  activeId=id; const c=chats.find(x=>x.id===id);
  $("welcome").classList.add("hidden"); $("messages").classList.remove("hidden"); $("messageForm").classList.remove("hidden");
  $("activeName").textContent=c.name; $("activeStatus").textContent="محادثة تجريبية";
  $("activeAvatar").textContent=c.letter; $("activeAvatar").style.background=c.color;
  renderMessages();renderList($("searchInput").value);
}
function renderMessages(){
  const c=chats.find(x=>x.id===activeId); $("messages").innerHTML="";
  c.messages.forEach(m=>{const d=document.createElement("div");d.className="message"+(m.mine?" mine":"");const p=document.createElement("p");p.textContent=m.text;const s=document.createElement("small");s.textContent=m.time;d.append(p,s);$("messages").appendChild(d);});
  $("messages").scrollTop=$("messages").scrollHeight;
}
function addChat(name){
  name=name.trim();if(!name)return;
  if(chats.some(c=>c.name.toLowerCase()===name.toLowerCase())){openChat(chats.find(c=>c.name.toLowerCase()===name.toLowerCase()).id);return;}
  const id="chat_"+Date.now();chats.unshift({id,name,letter:name[0],preview:"ابدأ أول رسالة",color:"linear-gradient(135deg,#238bff,#554bd6)",messages:[]});renderList();openChat(id);
}
$("messageForm").addEventListener("submit",e=>{e.preventDefault();const value=$("messageInput").value.trim();if(!value||!activeId)return;const c=chats.find(x=>x.id===activeId);c.messages.push({text:value,mine:true,time:now()});c.preview=value;$("messageInput").value="";renderMessages();renderList();});
$("newChatBtn").onclick=$("welcomeNewBtn").onclick=()=>$("newChatDialog").showModal();
$("newChatForm").addEventListener("submit",e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();addChat($("friendInput").value);$("friendInput").value="";$("newChatDialog").close();});
$("settingsBtn").onclick=()=>$("settingsDialog").showModal();
$("changeNameBtn").onclick=async()=>{if(!auth){alert("سجّل الدخول بعد إعداد Firebase أولاً.");return;}try{await signOut(auth);localStorage.removeItem("mchat_phone");userPhone="";$("loginDialog").showModal();$("otpStep").classList.add("hidden");$("phoneContinueBtn").classList.remove("hidden");}catch{alert("تعذر تسجيل الخروج.");}};
$("searchInput").addEventListener("input",e=>renderList(e.target.value));
$("emojiBtn").onclick=()=>$("emojiTray").classList.toggle("hidden");
$("emojiTray").onclick=e=>{const emoji=e.target.textContent.trim();if(emoji){$("messageInput").value+=$("emojiTray").textContent.trim().split(/\s+/).includes(emoji)?emoji:"";$("messageInput").focus();$("emojiTray").classList.add("hidden");}};
$("infoBtn").onclick=()=>alert("M CHAT — نسخة واجهة تجريبية. المحادثات هنا محلية على جهازك فقط وليست مشفرة أو متزامنة بين المستخدمين.");
function maskPhone(phone){return phone.length>6 ? phone.slice(0,3)+"••••"+phone.slice(-3) : phone;}
function setLoginError(message=""){ $("loginError").textContent=message; }
function getFullPhone(){
  const code=$("countryCode").value;
  let local=$("phoneInput").value.trim().replace(/\\D/g,"");
  // Remove the national trunk zero when the country code is added.
  local=local.replace(/^0+/,"");
  return code+local;
}
function setupRecaptcha(){
  if(!auth) return;
  if(recaptchaVerifier){try{recaptchaVerifier.clear();}catch{}}
  recaptchaVerifier=new RecaptchaVerifier(auth,"recaptcha-container",{size:"invisible"});
}
async function sendOtp(){
  setLoginError("");
  if(!firebaseConfigured){
    setLoginError("لازم تضيف بيانات مشروع Firebase في أعلى ملف app.js وتفعّل Phone Authentication قبل إرسال SMS.");
    return;
  }
  const phone=getFullPhone();
  if(!/^\\+[1-9]\\d{7,14}$/.test(phone)){
    setLoginError("راجع مفتاح الدولة ورقم الهاتف. استخدم رقمك بدون الصفر الأول بعد مفتاح الدولة.");
    return;
  }
  $("phoneContinueBtn").disabled=true;
  $("phoneContinueBtn").textContent="جاري إرسال الكود...";
  try{
    setupRecaptcha();
    confirmationResult=await signInWithPhoneNumber(auth,phone,recaptchaVerifier);
    $("otpStep").classList.remove("hidden");
    $("otpInput").focus();
    $("loginHint").textContent="تم إرسال كود التحقق إلى "+phone+". أدخل الكود لإكمال الدخول.";
    $("phoneContinueBtn").classList.add("hidden");
  }catch(error){
    setLoginError(error.code==="auth/invalid-phone-number"?"رقم الهاتف غير صحيح.":error.code==="auth/too-many-requests"?"تم طلب أكواد كثيرة. حاول لاحقاً.":"تعذر إرسال الكود: "+(error.message||"تحقق من إعدادات Firebase."));
    if(recaptchaVerifier){try{recaptchaVerifier.clear();}catch{} recaptchaVerifier=null;}
  }finally{
    $("phoneContinueBtn").disabled=false;
    $("phoneContinueBtn").textContent="إرسال كود التحقق SMS";
  }
}
async function verifyOtp(){
  setLoginError("");
  const code=$("otpInput").value.trim();
  if(!/^\\d{6}$/.test(code)){setLoginError("اكتب كود التحقق المكوّن من 6 أرقام.");return;}
  if(!confirmationResult){setLoginError("اطلب كود التحقق أولاً.");return;}
  $("verifyOtpBtn").disabled=true;
  try{
    const result=await confirmationResult.confirm(code);
    userPhone=result.user.phoneNumber || getFullPhone();
    localStorage.setItem("mchat_phone",userPhone);
    $("myName").textContent=maskPhone(userPhone);
    $("loginDialog").close();
  }catch(error){
    setLoginError(error.code==="auth/invalid-verification-code"?"كود التحقق غير صحيح. حاول مرة أخرى.":"تعذر تأكيد الكود. حاول مرة أخرى.");
  }finally{$("verifyOtpBtn").disabled=false;}
}
function boot(){
  renderList();
  if(auth){
    onAuthStateChanged(auth,user=>{
      if(user){
        userPhone=user.phoneNumber||"";
        if(userPhone){localStorage.setItem("mchat_phone",userPhone);$("myName").textContent=maskPhone(userPhone);if($("loginDialog").open)$("loginDialog").close();}
      }else if(!userPhone){$("loginDialog").showModal();}
    });
  }else{
    userPhone="";
    $("loginDialog").showModal();
  }
}
$("loginForm").addEventListener("submit",e=>{e.preventDefault();sendOtp();});
$("verifyOtpBtn").addEventListener("click",verifyOtp);
$("resendOtpBtn").addEventListener("click",sendOtp);
boot();
