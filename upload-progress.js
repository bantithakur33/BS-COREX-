const uploadUI = {
    show() {
        document.getElementById("uploadProgress").style.display = "block";
    },

    hide() {
        document.getElementById("uploadProgress").style.display = "none";
    },

    status(title, text, percent) {

        document.getElementById("uploadStatus").innerHTML = title;
        document.getElementById("uploadStep").innerHTML = text;
        document.getElementById("progressFill").style.width = percent + "%";

    }
};
function showUploadPreview(file){

    uploadUI.show();

    const video =
    document.getElementById("uploadVideoPreview");

    if(file && file.type.startsWith("video")){

        video.src = URL.createObjectURL(file);
        video.style.display = "block";

    }else{

        video.style.display = "none";

    }

    uploadUI.status(
        "Preparing...",
        "Preparing file...",
        10
    );

}

function updateUploadStage(stage){

    if(stage==="upload"){

        uploadUI.status(
            "Uploading...",
            "Uploading media...",
            50
        );

    }else if(stage==="saving"){

        uploadUI.status(
            "Saving...",
            "Saving post...",
            85
        );

    }else if(stage==="done"){

        uploadUI.status(
            "✅ Upload Complete",
            "Your post has been uploaded.",
            100
        );

        setTimeout(()=>{
            uploadUI.hide();
        },1500);

    }

}