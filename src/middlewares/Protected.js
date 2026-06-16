import React,{useState,useEffect,useRef} from "react";
import { Navigate,Outlet,useLocation } from "react-router-dom";
import { check_auth_api_route } from "../URLS";

export const Protected = ({children}) => {

    const [auth_status,set_auth_status] = useState(null);
    const [user,set_user] = useState({});
    const processedPathRef = useRef(null);
    const location = useLocation();

    useEffect(()=>{
        if(processedPathRef.current === location.pathname){
            return;
        }

        processedPathRef.current = location.pathname;
        
        async function check_auth_from_server(){
            fetch(check_auth_api_route,{
                method: 'POST',
            })
            .then(r => r.json())
            .then(async (response) => {
                console.log(response);
                if(response.status){
                    // window.location.reload();
                    set_auth_status(true);
                    set_user(response.user);
                    window.localStorage.setItem("user",JSON.stringify(response.user));
                }
                else{
                    set_auth_status(false);
                    return <Navigate to={`/app/sign-in`} replace />;
                }
            })
            .catch(err => {
                console.error(err);
            });
        }
        check_auth_from_server();
    },[location.pathname]);

    if(auth_status === null){
        return <div>Loading...</div>;
    }

    if(!auth_status){
        return <Navigate to={`/app/sign-in`} state={{from: location}} replace />;
    }


    return children;
}