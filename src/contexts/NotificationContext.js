import React,{createContext,useContext,useEffect,useState} from "react";
import { usePusherSocket } from "./SocketContext";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {

    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();
    const [notification,setNotification] = useState(
        [
            // {id:220,new_record:null,new_status:'processing started',user_id:2},
            // {id:2120,new_record:null,new_status:'extracting highest possible resolution',user_id:2},
            // {id:87,new_record:null,new_status:'processing 720p',user_id:2},
            // {id:20,new_record:null,new_status:'processing 480p',user_id:2}
        ]);

    useEffect(() => {
        if(auth_status){
            const channel = pusher.private('user-' + user.id)
            .listen('.new.user.notification',(data) => {
                console.log(data); 
                const newNotif = {id: data.id || Math.random(),...data};
                setNotification((prev) => [newNotif,...prev]);   
                
                setTimeout(()=>{
                    removeNotification(newNotif.id);
                },10000);
            });
        }
        else{
            // console.log('not subs pusher because user is signed out');
        }
        
        


        return()=>{
        }
    },[]);

    const removeNotification = (id) => {
        setNotification((prev) => prev.filter((n) => n.id !== id));
    };    
    

    return(
        <NotificationContext.Provider value={{}}>
            {children}
            <div className="fixed bottom-0 right-0">
                {notification.map((new_notification,index) => (
                    <div style={{transition:'0.5s'}} className="p-2 rounded-lg shadow-md bg-[#000000] m-2" key={index}>
                        <div className="flex flex-row justify-between bg-slate-800 p-1 items-end">
                            <span className="mr-3 text-white text-md font-bold underline">Info</span>
                            <button className="text-white text-md rounded-full py-0.5 px-2 bg-[#0043cc]" onClick={() => removeNotification(new_notification.id)}>X</button>
                        </div>
                        <span className="mr-3 text-white text-sm text-center">{new_notification.new_status}</span>
                    </div>
                ))}
            </div>
        </NotificationContext.Provider>
    );
};

export const useNotification = () => {
    return useContext(NotificationContext);
}