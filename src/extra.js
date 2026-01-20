export let app_title = "Code Cabinet Studios";
export function updateProgressBar(visible_status, progress){
    if(document.getElementById("progress_bar") !== null){
        if(visible_status === "hidden"){
            document.getElementById("progress_bar").classList.add("hidden")
            document.getElementById("progress_bar").classList.remove("block");
        }
        else {
            document.getElementById("progress_bar").classList.remove("hidden")
            document.getElementById("progress_bar").classList.add("block");
            document.getElementById("progress_bar").style.width = progress+"%";
        }
    }
}

export function updateElement(control,visible_status){
    if(document.getElementById(control) !== null){
        if(visible_status === "hidden"){
            if(document.getElementById(control).classList.contains("inline")){
                document.getElementById(control).classList.remove("inline")
            }
            else if(document.getElementById(control).classList.contains("inline-block")){
                document.getElementById(control).classList.remove("inline-block")
            }
            else{
                document.getElementById(control).classList.remove("block")
            }
            document.getElementById(control).classList.add("hidden");
        }
        else {
            document.getElementById(control).classList.remove("hidden")
            document.getElementById(control).classList.add(visible_status);
        }
    }
}
export function updateElementHTML(control,visible_status){
    if(document.getElementById(control) !== null){
        document.getElementById(control).style.display = visible_status;
    }
}

export function filter_input(input){
    input = input.toString();
    input = input.replace(/[^a-zA-Z ]/g, "");
    input = input.trim()
    return input;
}
