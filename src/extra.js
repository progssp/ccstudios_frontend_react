import Echo from "laravel-echo";
import Pusher from "pusher-js";
import { api_route } from "./URLS";

let channel = null;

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

export function getCurrentUser() {
    let cur_user = window.localStorage.getItem("user") !== null ? window.localStorage.getItem("user") : null;
    if (cur_user === null) {
        return null;
    }
    else {
        return JSON.parse(window.localStorage.getItem("user"));
    }
}

export async function connectToSocket(){
    console.log(process.env.REACT_APP_PUSHER_APP_KEY);
    
    // return null;
    if (channel !== null) {
        console.log("cannel is not nul");        
        return channel;
    }
    else{
        console.log("cannel nul");
    }

    let user = getCurrentUser() !== null ? getCurrentUser() : null;
    
    if(user === null){return null;}
    
    try{
        window.Pusher = Pusher;
        
        Pusher.logToConsole = true;
        
        window.Echo = new Echo({
            broadcaster: 'pusher',
            key: process.env.REACT_APP_PUSHER_APP_KEY,
            cluster: 'eu',
            forceTLS: true,
            authEndpoint: `${api_route}/broadcasting/auth`,
        });
        
        return window.Echo;
    }
    catch(exception){
        console.error(exception);
    }
}