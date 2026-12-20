// ================= OPEN CHAT =================

async function openChat(email,name){

currentChatUser = email;

document.getElementById("chatPage")
.classList.remove("active");

document.getElementById("chatWindow")
.classList.add("active");

document.getElementById("chatUserName")
.innerHTML = name;

let myEmail =
localStorage.getItem("userEmail");

await client
.from("messages")
.update({ seen:true })
.eq("sender_email", email)
.eq("receiver_email", myEmail);

loadMessages();
const { data:userStatus } =
await client
.from("users")
.select("online,last_seen")
.eq("email", email)
.single();

document.getElementById("ngStatus").innerHTML =
userStatus?.online
? "🟢 Online"
: "⚫ Offline";

}
function openChatPage(){
    
    if(!checkLoginRequired()) return;
    closeSearchPage();
    stopAllReels();
    document.getElementById("invitedPeoplePage")
.classList.remove("active");
    document.getElementById("chatWindow")
.classList.remove("active");
document.body.classList.remove("reels-mode");

document.getElementById("homePage")
.classList.remove("active");

document.getElementById("myPage")
.classList.remove("active");

document.getElementById("dashboardPage")
.classList.remove("active");

document.getElementById("commentsPage")
.classList.remove("active");

document.getElementById("chatPage")
.classList.add("active");

document.getElementById("createPage")
.classList.remove("active");
document.getElementById("notificationPage")
.classList.remove("active");

loadChatUsers();

if(!typingChannelCreated){

typingChannelCreated = true;

client
.channel("typing-room")
.on(
"postgres_changes",
{
event:"*",
schema:"public",
table:"typing_status"
},
async ()=>{

let myEmail =
localStorage.getItem("userEmail");

const { data } =
await client
.from("typing_status")
.select("*")
.eq("sender_email", currentChatUser)
.eq("receiver_email", myEmail)
.single();

document.getElementById("typingStatus")
.innerHTML =
(data && data.typing)
? "Typing..."
: "";

}
)
.subscribe();

}

}

async function sendMessage(){
    if(!currentChatUser){
    alert("Open a chat first");
    return;
}

let myEmail =
localStorage.getItem("userEmail");
let text =
document.getElementById("chatMessage").value;

console.log("Current Chat User:", currentChatUser);
await client
.from("typing_status")
.update({ typing:false })
.eq("sender_email", myEmail)
.eq("receiver_email", currentChatUser);

if(text=="") return;


let senderName =

localStorage.getItem("name");


const { error } = await client
.from("messages")
.insert({

sender_email: myEmail,
receiver_email: currentChatUser,
message: encryptMessage(text),
seen:false

});

console.log("Send Error:", error);



await client
.from("notifications")
.insert({

user_email: currentChatUser,

title: "New Message",

message:
senderName + " sent you a message"

});

document.getElementById("chatMessage").value = "";

loadMessages();

}

// ================= LOAD MESSAGES =================

async function loadMessages(){

    let myEmail =
    localStorage.getItem("userEmail");

    console.log("My Email:", myEmail);
    console.log("Current Chat User:", currentChatUser);

const { data } =
await client
.from("messages")
.select("*")
.order("id",{ascending:true});

let html = "";

data.forEach(msg=>{
   console.log(
msg.sender_email,
msg.receiver_email,
msg.message
); 

if(

(msg.sender_email == myEmail &&
msg.receiver_email == currentChatUser)

||

(msg.sender_email == currentChatUser &&
msg.receiver_email == myEmail)

){

let mine =
msg.sender_email == myEmail;

html += `

<div style="
display:flex;
justify-content:${mine ? "flex-end" : "flex-start"};
margin:8px 0;
">

<div style="
max-width:70%;
padding:10px 15px;
border-radius:15px;
background:${mine ? "#4CAF50" : "white"};
color:${mine ? "white" : "black"};
box-shadow:0 1px 5px rgba(0,0,0,0.1);
">

${decryptMessage(msg.message)}
${mine
? `<div style="font-size:12px;text-align:right;">
${msg.seen ? "🔵✓✓" : "✓"}
</div>`
: ""}

</div>

</div>

`;

}

});

document.getElementById("chatBox")
.innerHTML = html;
document.getElementById("chatBox").scrollTop =
document.getElementById("chatBox").scrollHeight;

}
async function listenForCalls() {
    const {
        data: { user }
    } = await supabase.auth.getUser();

    if (!user) return;

    supabase
        .channel("incoming-calls")
        .on(
            "postgres_changes",
            {
                event: "INSERT",
                schema: "public",
                table: "calls",
                filter: `receiver_id=eq.${user.id}`
            },
            (payload) => {

                const call = payload.new;

                const accept = confirm("📞 Incoming Audio Call\n\nAccept?");

                if (accept) {

                    supabase
                        .from("calls")
                        .update({ status: "accepted" })
                        .eq("id", call.id);

                } else {

                    supabase
                        .from("calls")
                        .update({ status: "rejected" })
                        .eq("id", call.id);

                }

            }
        )
        .subscribe();
}