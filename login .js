// ================= SEND OTP =================

async function sendOTP(event){

let email =
document.getElementById("email").value.trim().toLowerCase();

if(email==""){
alert("Enter Email");
return;
}

let btn = event.target;

btn.disabled = true;
btn.innerHTML = "Sending...";

document.getElementById("msg")
.innerHTML = "Please wait...";

const { error } =
await client.auth.signInWithOtp({

email:email,

options:{
shouldCreateUser:true
}

});

if(error){

document.getElementById("msg")
.innerHTML = error.message;

btn.disabled = false;
btn.innerHTML = "Send OTP";

}else{

sessionStorage.setItem("pendingOTPEmail", email);

document.getElementById("email").value = email;

document.getElementById("msg")
.innerHTML = "OTP Sent ✅ Please check your email.";

btn.innerHTML = "Wait 60s";

let seconds = 60;

let timer = setInterval(()=>{

seconds--;

btn.innerHTML = "Wait " + seconds + "s";

if(seconds <= 0){

clearInterval(timer);

btn.disabled = false;
btn.innerHTML = "Send OTP";

}

},1000);

}

}
// ================= LOGIN =================

async function loginUser(){

let email =
document.getElementById("email").value.trim().toLowerCase();

let otp =
document.getElementById("otp").value.trim();


let name =
document.getElementById("name").value;

if(email=="" || otp==""){
alert("Enter Email and OTP");
return;
}

if(otp.length !== 8){
alert("Please enter the 8-digit OTP");
return;
}
const { error } =
await client.auth.verifyOtp({

email:email,
token:otp,
type:"email"

});

if(error){

alert(error.message);

}else{

sessionStorage.removeItem("pendingOTPEmail");

localStorage.setItem("name",name);

localStorage.setItem("userEmail",email);

let inviterEmail =
localStorage.getItem("inviteRef");

if(
inviterEmail &&
inviterEmail !== email
){

const { data:alreadyInvited } =
await client
.from("invites")
.select("*")
.eq("invited_email", email);

if(
!alreadyInvited ||
alreadyInvited.length === 0
){

await client
.from("invites")
.insert({

inviter_email: inviterEmail,

invited_email: email,

invited_name: name

});

}

}

await client
.from("users")
.upsert({
email: email,
online: true
});
await client
.from("users")
.upsert({
email: email,
name: name,
online: true,
last_seen: new Date().toISOString()
});
const { data, error } = await client
.from("user_profiles")
.upsert({
    email: email,
    name: name,
    online: true,
    last_seen: new Date().toISOString()
}, {
    onConflict: "email"
});

console.log(error);


document.getElementById("topName")
.innerHTML = name;

document.getElementById("login")
.style.display = "none";


await client
.from("user_profiles")
.upsert({
    email: email,
    name: name
}, {
    onConflict: "email"
});

loadPosts();
loadMyPosts();
loadDashboard();

checkBlueTickReward();
}

}
function checkLoginRequired(){

let email = localStorage.getItem("userEmail");

if(!email){

alert("⚠ Please Login First");

document.getElementById("login").style.display = "flex";

return false;
}

return true;

}