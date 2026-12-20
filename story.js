let storyList = [];
let currentStoryIndex = 0;
let storyViewer = null;
let storyTimer = null;
let storyProgressTimer = null;
let storyTimeLeft = 15;           
async function uploadStory(file){

if(!file) return;

let email = localStorage.getItem("userEmail");
let username = localStorage.getItem("name");
let profile = localStorage.getItem("profile");

let ext = file.name.split(".").pop();
let fileName = "story_" + Date.now() + "." + ext;

const { error } = await client.storage
.from("update")
.upload(fileName, file);

if(error){
alert(error.message);
return;
}

const { data } = client.storage
.from("update")
.getPublicUrl(fileName);

let url = data.publicUrl;

const expiresAt = new Date(
    Date.now() + 24 * 60 * 60 * 1000
).toISOString();

await client.from("stories").insert({

    email: email,
    username: username,
    profile: profile,
    story_url: url,
    story_type: file.type.startsWith("video") ? "video" : "image",
    expires_at: expiresAt,

    file_name: fileName

});

alert("Story Uploaded");

loadStories();

}
async function loadStories(){
    await deleteExpiredStories();

const now = new Date().toISOString();

const { data: stories, error } = await client
.from("stories")
.select("*")
.gt("expires_at", now)
.order("created_at", { ascending: false });

if(error) return;
storyList = stories;

let html = `
<div class="storyItem"
onclick="document.getElementById('storyFile').click()">
<div class="storyRing">
<img src="${localStorage.getItem("profileImage") || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}">
</div>
<div class="storyName">Your Story</div>
</div>
`;

let shownUsers = [];

 stories.forEach((story,index)=>{

if(shownUsers.includes(story.email)) return;

shownUsers.push(story.email);

html += `
<div class="storyItem" onclick="openStory(${index})">
<div class="storyRing">
<img src="${story.profile || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}">
</div>
<div class="storyName">${story.username || "User"}</div>
</div>
`;

});

document.getElementById("storyBar").innerHTML = html;

}

function openStory(index){
    if(storyViewer){

clearInterval(storyTimer);

storyViewer.remove();

}

currentStoryIndex = index;

let story = storyList[currentStoryIndex];

let url = story.story_url;

let type = story.story_type;
let profile = story.profile || "https://cdn-icons-png.flaticon.com/512/149/149071.png";

let username = story.username || "User";


let viewer = document.createElement("div");
storyViewer = viewer;

viewer.style = `
position:fixed;
top:0;
left:0;
width:100%;
height:100%;
background:black;
z-index:999999;
display:flex;
justify-content:center;
align-items:center;
`;

if(type==="video"){

viewer.innerHTML = `
<video
src="${url}"
controls
autoplay
style="
width:100%;
height:100%;
object-fit:contain;
">
</video>
`;

}else{

viewer.innerHTML = `

<div id="storyHeader">

<div id="storyUser">

<img src="${profile}">

<div>

<b>${username}</b>

<div id="storyTimerText">15s</div>

</div>

</div>

<div id="closeStory">✕</div>

</div>

<img
src="${url}"
style="
width:100%;
height:100%;
object-fit:contain;
">
<div id="leftTap"></div>
<div id="rightTap"></div>

`;
}

viewer.onclick = function(){

clearInterval(storyTimer);

viewer.remove();

};

document.body.appendChild(viewer);
document.getElementById("leftTap").onclick = function(e){

e.stopPropagation();

if(currentStoryIndex > 0){

openStory(currentStoryIndex - 1);

}

};

document.getElementById("rightTap").onclick = function(e){

e.stopPropagation();

if(currentStoryIndex < storyList.length - 1){

openStory(currentStoryIndex + 1);

}else{

clearInterval(storyTimer);

viewer.remove();

}

};
document.getElementById("closeStory").onclick = function(){

clearInterval(storyTimer);

viewer.remove();

};
storyTimeLeft = 15;

clearInterval(storyTimer);

storyTimer = setInterval(()=>{

storyTimeLeft--;

if(storyTimeLeft <= 0){

clearInterval(storyTimer);

if(currentStoryIndex < storyList.length - 1){

openStory(currentStoryIndex + 1);

}else{

viewer.remove();

}

}

},1000);

}
async function deleteExpiredStories(){

    const { data: expired } = await client
        .from("stories")
        .select("id,file_name")
        .lte("expires_at", new Date().toISOString());

    if(!expired) return;

    for(const story of expired){

        if(story.file_name){

            await client.storage
                .from("update")
                .remove([story.file_name]);

        }

        await client
            .from("stories")
            .delete()
            .eq("id", story.id);

    }

}
function loadMyStoryProfile() {

    const img = document.getElementById("myStoryProfile");

    if (!img) return;

    img.src =
        localStorage.getItem("profileImage") ||
        "https://cdn-icons-png.flaticon.com/512/149/149071.png";

}
let lastScroll = 0;

window.addEventListener("scroll", function () {

    const storyBar = document.getElementById("storyBar");
    const currentScroll = window.pageYOffset;

    if (currentScroll < 20) {
        storyBar.classList.remove("hideStory");
    } else if (currentScroll > lastScroll) {
        // Scroll Down
        storyBar.classList.add("hideStory");
    } else {
        // Scroll Up
        storyBar.classList.remove("hideStory");
    }

    lastScroll = currentScroll;

});