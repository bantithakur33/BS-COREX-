// ================= SEARCH PROFILE =================

let viewedProfileEmail = "";

// Open Profile
async function openUserProfile(email){

viewedProfileEmail = email;

// Hide All Pages
document.getElementById("homePage").classList.remove("active");
document.getElementById("dashboardPage").classList.remove("active");
document.getElementById("searchPage").classList.remove("active");
document.getElementById("chatPage").classList.remove("active");
document.getElementById("chatWindow").classList.remove("active");
document.getElementById("notificationPage").classList.remove("active");
document.getElementById("createPage").classList.remove("active");
document.getElementById("myPage").classList.remove("active");

// Show Profile
document.getElementById("userProfilePage")
.classList.add("active");

document.querySelector(".content").scrollTop = 0;

// Load Data
await loadViewedProfile(email);
}
async function loadViewedProfile(email){

const { data:profile } =
await client
.from("user_profiles")
.select("*")
.eq("email", email)
.single();

const { data:posts } =
await client
.from("posts")
.select("*")
.eq("email", email)
.order("id",{ascending:false});

if(!profile && (!posts || posts.length===0)){
alert("Profile not found");
return;
}

// ---------- Profile Image ----------

let profilePic =
profile?.profile ||
posts?.[0]?.profile ||
"https://cdn-icons-png.flaticon.com/512/149/149071.png";

document.getElementById("viewProfilePic").src =
profilePic;

// ---------- Cover ----------

let cover =
profile?.cover || "";

document.querySelector(".view-cover").style.backgroundImage =
cover
? `url('${cover}')`
: "linear-gradient(135deg,#0095F6,#4CAF50)";

// ---------- Name ----------

let name =
profile?.name ||
posts?.[0]?.name ||
"User";

document.getElementById("viewProfileName").innerHTML =
name;

// ---------- Username ----------

let username =
profile?.username ||
name.toLowerCase().replaceAll(" ","");

document.getElementById("viewUsername").innerHTML =
"@" + username;

// ---------- Bio ----------

document.getElementById("viewBio").innerHTML =
profile?.bio ||
"No bio yet.";

// ---------- Location ----------

document.getElementById("viewLocation").innerHTML =
profile?.location ||
"";

// ---------- Blue Tick ----------

const { data:tick } =
await client
.from("blue_ticks")
.select("*")
.eq("email",email)
.maybeSingle();

document.getElementById("viewBlueTick").style.display =
tick ? "inline-flex" : "none";

// Continue...
loadViewedPosts(posts);
loadViewedFollowers(email);
loadViewedFollowing(email);
checkFollowStatus();

}
// ================= FOLLOWERS =================

async function loadViewedFollowers(email){

const { data } =
await client
.from("followers")
.select("*")
.eq("following_email", email);

document.getElementById("viewFollowersCount").innerHTML =
data ? data.length : 0;

}

// ================= FOLLOWING =================

async function loadViewedFollowing(email){

const { data } =
await client
.from("followers")
.select("*")
.eq("follower_email", email);

document.getElementById("viewFollowingCount").innerHTML =
data ? data.length : 0;

}

// ================= POSTS =================

function loadViewedPosts(posts){

document.getElementById("viewPostsCount").innerHTML =
posts.length;

let html = "";

posts.forEach(post=>{

if(!post.image) return;

// ---------- VIDEO ----------

if(
post.image.includes(".mp4") ||
post.image.includes(".webm") ||
post.image.includes(".mov")
){

html += `

<video
controls
playsinline>

<source
src="${post.image}"
type="video/mp4">

</video>

`;

}

// ---------- IMAGE ----------

else{

html += `

<img
src="${post.image}"
loading="lazy">

`;

}

});

document.getElementById("viewProfilePosts").innerHTML =

html ||

`

<div style="
grid-column:1/-1;
padding:40px;
text-align:center;
color:gray;
font-size:18px;
">

No Posts Yet

</div>

`;

}
// ================= FOLLOW / UNFOLLOW =================

async function toggleFollowProfile(){

let myEmail =
localStorage.getItem("userEmail");

if(!myEmail){

alert("Please login first");
return;

}

if(myEmail === viewedProfileEmail){

return;

}

let btn =
document.getElementById("profileFollowBtn");

const { data } =
await client
.from("followers")
.select("*")
.eq("follower_email", myEmail)
.eq("following_email", viewedProfileEmail);

if(data && data.length > 0){

await client
.from("followers")
.delete()
.eq("follower_email", myEmail)
.eq("following_email", viewedProfileEmail);

btn.innerHTML = "Follow";
btn.style.background = "#4CAF50";

}else{

await client
.from("followers")
.insert({

follower_email: myEmail,
following_email: viewedProfileEmail

});

btn.innerHTML = "Following";
btn.style.background = "gray";

}

loadViewedFollowers(viewedProfileEmail);

}

// ================= SHARE PROFILE =================

function shareViewedProfile(){

let link =
location.origin +
"/?profile=" +
encodeURIComponent(viewedProfileEmail);

navigator.clipboard.writeText(link);

alert("Profile link copied ✅");

}

// ================= BACK =================

function backFromViewedProfile(){

document
.getElementById("userProfilePage")
.classList.remove("active");

openSearchPage();

}
// ================= CHECK FOLLOW STATUS =================

async function checkFollowStatus(){

let myEmail = localStorage.getItem("userEmail");

let btn = document.getElementById("profileFollowBtn");

if(!myEmail || myEmail === viewedProfileEmail){

btn.style.display = "none";
return;

}

btn.style.display = "block";

const { data } =
await client
.from("followers")
.select("*")
.eq("follower_email", myEmail)
.eq("following_email", viewedProfileEmail);

if(data && data.length > 0){

btn.innerHTML = "Following";
btn.style.background = "gray";

}else{

btn.innerHTML = "Follow";
btn.style.background = "#4CAF50";

}

}