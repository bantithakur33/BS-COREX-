const YOUTUBE_API_KEY = "AIzaSyDuMEbqADKebgz8FHXgzCooKJoCQDMQ1DM";
async function getYouTubeShorts() {
  const query = "shorts";

  const url =
    `https://www.googleapis.com/youtube/v3/search` +
    `?part=snippet` +
    `&q=${encodeURIComponent(query)}` +
    `&type=video` +
    `&videoDuration=short` +
    `&maxResults=5` +
    `&key=${YOUTUBE_API_KEY}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`YouTube API Error: ${response.status}`);
    }

    const data = await response.json();

    return (data.items || []).map(item => ({
      youtubeId: item.id.videoId,
      title: item.snippet.title,
      channelName: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails?.high?.url ||
                 item.snippet.thumbnails?.default?.url
    }));

  } catch (error) {
    console.error("YouTube Shorts Error:", error);
    return [];
  }
}
    function setupReels(){

let videos =
document.querySelectorAll("video.reel-video");

const observer =
new IntersectionObserver(entries=>{

entries.forEach(entry=>{

if(entry.isIntersecting){

document
.querySelectorAll("video.reel-video")
.forEach(v=>{

if(v !== entry.target){
v.pause();
v.currentTime = 0;
}

});

entry.target.play().catch(()=>{});

}else{

entry.target.pause();

}

});

},{ threshold:0.7 });

videos.forEach(video=>{
observer.observe(video);
});

}
function openReelPage(){
    document.getElementById("invitedPeoplePage")
.classList.remove("active");

document.getElementById("homePage")
.classList.remove("active");

document.getElementById("myPage")
.classList.remove("active");

document.getElementById("dashboardPage")
.classList.remove("active");

document.getElementById("commentsPage")
.classList.remove("active");

document.getElementById("chatPage")
.classList.remove("active");

document.getElementById("createPage")
.classList.add("active");

document.getElementById("reelUploadPage")
.style.display = "block";

document.getElementById("reelUploadPage")
.classList.add("active");

let fileInput =
document.getElementById("fileInput");

fileInput.accept = "video/*";

selectedFile = null;

fileInput.onchange = function(e){

selectedFile = e.target.files[0];

if(!selectedFile) return;

let video =
document.getElementById("reelPreview");

video.src =
URL.createObjectURL(selectedFile);

video.style.display = "block";

};

setTimeout(()=>{

fileInput.click();
loadReels();

},300);

}

async function loadReels(){
    
const { data } =
await client 
.from("posts")
.select("*")
.order("id",{ascending:false});
const youtubeShorts = await getYouTubeShorts();

document.getElementById("frontOutput") .innerHTML = `

<div style="
height:100vh;
display:flex;
justify-content:center;
align-items:center;
background:black;
color:white;
font-size:22px;
">

⏳ Loading Reels...

</div>

`;


data.forEach(post=>{

if(
post.image &&
(
post.image.includes(".mp4") ||
post.image.includes(".webm") ||
post.image.includes(".mov")
)
){

document.getElementById("frontOutput") 
.innerHTML += `

<div class="reel-box">
<div class="reel-loader"
style="
position:absolute;
top:50%;
left:50%;
transform:translate(-50%,-50%);
color:white;
font-size:20px;
z-index:999;
">
⏳ Loading...
</div>

<video
class="reel-video"
src="${post.image}"
playsinline
onclick="this.muted=!this.muted"
autoplay
loop
controls
onloadeddata="this.previousElementSibling.style.display='none'">
</video>

<div class="reel-info">

<div>

<h3>@${post.name}</h3>

<p>${post.description}</p>

<button
onclick="followUser('${post.email}',this)"
class="follow-reel-btn">

Follow

</button>

</div>

<div class="reel-side">

<button onclick="likePost(${post.id})">
❤️
</button>

<button>
💬
</button>

<button>
📤
</button>

</div>

</div>

</div>

`;

}
});

youtubeShorts.forEach(video => {

  document.getElementById("frontOutput").innerHTML += `

    <div class="reel-box youtube-reel">

      <div class="reel-loader">
        ⏳ Loading...
      </div>

      <div
  class="youtube-placeholder"
  style="
    width:100%;
    height:100%;
    background:#000 url('${video.thumbnail}') center/cover no-repeat;
    display:flex;
    align-items:center;
    justify-content:center;
  "
>
  <div
    style="
      background:rgba(0,0,0,.65);
      padding:15px 20px;
      border-radius:50%;
      font-size:30px;
    "
  >
    ▶️
  </div>
</div>

      <div class="reel-info">

        <div>
          <h3>▶️ ${video.channelName}</h3>
          <p>${video.title}</p>
        </div>

        <div class="reel-side">
          <button>❤️</button>
          <button>💬</button>
          <button>📤</button>
        </div>

      </div>

    </div>

  `;

});

setupReels(); 
}


async function uploadReel(){

let text =
document.getElementById("reelDescription").value;

if(!selectedFile){

alert("Select Reel");

return;

}

let email =
localStorage.getItem("userEmail");

let name =
localStorage.getItem("name");

let fileName =
Date.now()+"_"+selectedFile.name;

const { error } =
await client.storage
.from("update")
.upload(fileName, selectedFile, {
contentType:selectedFile.type,
upsert:true
});

if(error){

alert(error.message);

return;

}

const { data:urlData } =
client.storage
.from("update")
.getPublicUrl(fileName);

let videoUrl =
urlData.publicUrl;

let date =
new Date().toLocaleString();

await client
.from("posts")
.insert({

name:name,
email:email,
image:videoUrl,
description:text,
date:date

});
const { data:followers } =
await client
.from("followers")
.select("*")
.eq("following_email", email);

for(let f of followers){

await client
.from("notifications")
.insert({

user_email: f.follower_email,
title: "New Reel",

message:
name + " uploaded a new reel"

});

}



alert("Reel Uploaded ✅");

document.getElementById("reelDescription").value = "";

document.getElementById("reelUploadPage")
.style.display = "none";

document.getElementById("createPage")
.classList.remove("active");


document.getElementById("homePage")
.classList.add("active");
loadPosts();
}
function cancelReelPreview(){
    

selectedFile = null;

document.getElementById("reelPreview").src = "";

document.getElementById("reelPreview").style.display = "none";

document.getElementById("reelDescription").value = "";

document.getElementById("reelUploadPage").style.display = "none";

}
function ShowReels(){

stopAllReels();

document.querySelector(".header")
.style.display = "none";

document.body.classList.add("reels-mode");

document.getElementById("latestText")
.style.display = "none";


document.getElementById("postUploadPage")
.style.display = "none";

document.getElementById("homePage")
.classList.add("active");

document.getElementById("myPage")
.classList.remove("active");

document.getElementById("dashboardPage")
.classList.remove("active");

document.getElementById("commentsPage")
.classList.remove("active");

document.getElementById("chatPage")
.classList.remove("active");

document.getElementById("createPage")
.classList.remove("active");

loadReels();

}
function stopAllReels(){

let videos =
document.querySelectorAll("video");

videos.forEach(video=>{

video.pause();


});

}