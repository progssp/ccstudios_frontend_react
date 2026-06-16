import React,{createContext,useContext,useEffect,useState} from "react";
import Pusher from "pusher-js";
import Echo from "laravel-echo";
import { api_route } from "../URLS";

const SocketContext = createContext(null);

export const SocketProvider = ({children}) => {
    const [pusher, setPusher] = useState(null);

    useEffect(() => {
        window.Echo = new Echo({
            broadcaster: 'pusher',
            key: process.env.REACT_APP_PUSHER_APP_KEY,
            cluster: 'eu',
            forceTLS: true,
            authEndpoint: `${api_route}/broadcasting/auth`,
        });
        setPusher(window.Echo);

        return()=>{
            window.Echo.disconnect();
            window.Echo = null;
            setPusher(null);
        }
    },[]);

    return(
        <SocketContext.Provider value={pusher}>
            {children}
        </SocketContext.Provider>
    );
};

export const usePusherSocket = () => {
    return useContext(SocketContext);
}