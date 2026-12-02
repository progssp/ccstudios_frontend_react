import React,{createContext,useContext,useEffect,useState} from "react";
import Pusher from "pusher-js";
import Echo from "laravel-echo";
import { api_route } from "../URLS";
import { check_auth_api_route } from "../URLS";

const SocketContext = createContext(null);

export const SocketProvider = ({children}) => {
    const [pusher, setPusher] = useState(null);
    const [pusherStatus, setPusherStatus] = useState("disconnected");
    const [auth_status, set_auth_status] = useState(false);
    const [user, set_user] = useState({});
    const [loading, set_loading] = useState(true);

    useEffect(() => {
        async function connectSocket(){
            try{
                const user_from_server = await check_auth_from_server();
                
                if(user_from_server !== undefined){
                    const echoInstance = new Echo({
                        broadcaster: 'pusher',
                        key: process.env.REACT_APP_PUSHER_APP_KEY,
                        cluster: 'eu',
                        forceTLS: true,
                        authEndpoint: `${api_route}/broadcasting/auth`,
                    });


                    await new Promise((resolve,reject) => {
                        const pusherConnection = echoInstance.connector.pusher.connection;

                        pusherConnection.bind('connected', () => {
                            resolve();
                            
                            console.log('pusher connected');            
                        });

                        pusherConnection.bind('error', (err) => {
                            reject(err);
                            console.log('pusher connection err: ' + err);            
                        });
                            
                    });

                    setPusher(echoInstance);
                }
            }
            catch(error){
                console.log(error);                
            }
            finally{
                set_loading(false);
            }
        }

        connectSocket();

        return()=>{
            if(pusher){
                pusher.disconnect();
                setPusher(null);
            }
        }
    },[]);

    if(loading){
        return (
            <div className="flex flex-row justify-center items-center">
                <span className="text-xl text-white">Loading...</span>
            </div>
        );
    }

    async function check_auth_from_server(){
        try{
            const response = await fetch(check_auth_api_route,{
                method: 'POST',
            });
            const result = await response.json();
            if(!result.status){
                if(window.location.pathname === "/app/user/dashboard"){                
                    window.location.href = "/app/sign-in";
                }
                return undefined;
            }

            set_auth_status(true);
            set_user(result.user);
            window.localStorage.setItem("user",JSON.stringify(result.user));
            return result.user;
        }
        catch(err){
            console.log(err);            
        }
    }

    return(
        <SocketContext.Provider value = {{ auth_status, user, pusher, pusherStatus }}>
            {children}
        </SocketContext.Provider>
    );
};

export const usePusherSocket = () => {
    return useContext(SocketContext);
}