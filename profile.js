// ================= PROFILE IMAGE =================

async function changeProfile(event){

let file = event.target.files[0];

if(!file) return;

let myEmail =
localStorage.getItem("userEmail");

let fileName =
"profile_" +
Date.now() +
"_" +
file.name;

const { error } =
await client.storage
.from("profiles")
.upload(fileName,file,{
upsert:true
});

if(error){

alert(error.message);
return;

}

const { data:urlData } =
client.storage
.from("profiles")
.getPublicUrl(fileName);

let imageUrl =
urlData.publicUrl;

document.getElementById("profilePreview").src =
imageUrl;

localStorage.setItem(
"profileImage",
imageUrl
);

await client
.from("posts")
.update({
profile:imageUrl
})
.eq("email",myEmail);

alert("Profile Updated ✅");

}
function changeCover(event){

let file = event.target.files[0];

if(!file) return;

let reader = new FileReader();

reader.onload = async function(e){

let image = e.target.result;

document.getElementById("profileCover")
.style.backgroundImage =
`url('${image}')`;

localStorage.setItem(
"coverImage",
image
);

};

reader.readAsDataURL(file);

}
async function loadUserBio(){

    let email = localStorage.getItem("userEmail");

    const { data, error } = await client
    .from("user_profiles")
    .select("bio")
    .eq("email", email)
    .single();

    if(error || !data) return;

    document.getElementById("userBio").innerHTML =
    data.bio || "💬 No bio yet";

    document.getElementById("changeBio").value =
    data.bio || "";
}

async function updateOnlineStatus(){

    let email = localStorage.getItem("userEmail");
    if(!email) return;

    await client
    .from("users")
    .upsert({
        email: email,
        online: true,
        last_seen: new Date().toISOString()
    },{
        onConflict: "email"
    });

}

async function toggleFollowProfile(){

    let btn = document.getElementById("profileFollowBtn");

    await followUser(viewedProfileEmail, btn);

    let myEmail = localStorage.getItem("userEmail");

    const { data } = await client
        .from("followers")
        .select("*")
        .eq("follower_email", myEmail)
        .eq("following_email", viewedProfileEmail);

    if(data.length > 0){

        btn.innerHTML = "Following";
        btn.style.background = "gray";

    }else{

        btn.innerHTML = "Follow";
        btn.style.background = "#4CAF50";

    }

}
function backToDashboard(){

document.getElementById("followersPage")
.classList.remove("active");

document.getElementById("dashboardPage")
.classList.add("active");

}
let selectedShareUsers = [];

async function openShareProfile(){

    document.querySelectorAll(".page")
    .forEach(p=>p.classList.remove("active"));

    document
    .getElementById("shareProfilePage")
    .classList.add("active");

    const { data } = await client
    .from("followers")
    .select("*");

    let myEmail =
    localStorage.getItem("userEmail");

    let html = "";

    let added = [];

    for(let u of data){

        if(u.follower_email !== myEmail) continue;

        if(added.includes(u.following_email))
        continue;

        added.push(u.following_email);

        const { data:userPost } =
        await client
        .from("posts")
        .select("*")
        .eq("email",u.following_email)
        .limit(1);

        let name =
        userPost.length
        ? userPost[0].name
        : u.following_email;

        let img =
        userPost.length
        ? (userPost[0].profile ||
        "https://cdn-icons-png.flaticon.com/512/149/149071.png")
        : "https://cdn-icons-png.flaticon.com/512/149/149071.png";

        html += `
        <label style="
        display:flex;
        align-items:center;
        padding:15px;
        border-bottom:1px solid #ddd;">

            <input
            type="checkbox"
            value="${u.following_email}"
            onchange="toggleShareUser(this)">

            <img
            src="${img}"
            style="
            width:50px;
            height:50px;
            border-radius:50%;
            margin:0 12px;">

            <b>${name}</b>

        </label>`;
    }

    document.getElementById("shareUsersList").innerHTML = html;
}

function toggleShareUser(box){

    if(box.checked){

        selectedShareUsers.push(box.value);

    }else{

        selectedShareUsers =
        selectedShareUsers.filter(
        x=>x!==box.value
        );

    }

}
window.sendProfileToSelected = async function () {




    if(selectedShareUsers.length === 0){
        alert("Select at least one user");
        return;
    }

    let myEmail = localStorage.getItem("userEmail");
    let myName = localStorage.getItem("name");

    // Apni profile ka link
    let profileLink =
    window.location.origin +
    "/?profile=" +
    encodeURIComponent(myEmail);

    for(let email of selectedShareUsers){

        await client
        .from("messages")
        .insert({

            sender_email: myEmail,
            receiver_email: email,

            message:
`👤 ${myName} shared a profile

${profileLink}`

        });

    }

    alert("✅ Profile Shared");

    
    selectedShareUsers = [];

// Share page band karo
document.getElementById("shareProfilePage")
.classList.remove("active");

// Dashboard wapas kholo
document.getElementById("dashboardPage")
.classList.add("active");

// Checkbox bhi clear kar do
document.querySelectorAll("#shareUsersList input[type='checkbox']")
.forEach(cb => cb.checked = false);

    openChatPage();

}