import React,{useState,useEffect,useRef} from "react";
import { Navigate,Outlet,useLocation } from "react-router-dom";
import { check_auth_api_route } from "../URLS";
import { usePusherSocket } from "../contexts/SocketContext";

export const Protected = ({children}) => {

    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();
    
    const processedPathRef = useRef(null);
    const location = useLocation();

    useEffect(()=>{
        if(processedPathRef.current === location.pathname){
            return;
        }

        processedPathRef.current = location.pathname;
       
    },[location.pathname]);


    if(!auth_status){
        return <Navigate to={`/app/sign-in`} state={{from: location}} replace />;
    }


    return children;
}