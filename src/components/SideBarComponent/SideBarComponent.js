import './DashboardComponent.css';
import {useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { usePusherSocket } from '../../contexts/SocketContext';
import { Link } from 'react-router-dom';
import NavbarComponent from '../NavbarComponent/NavbarComponent';


const DashboardComponent = () => {

    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();

    let nav = useNavigate(); 
    const [param] = useSearchParams("");
    let activeSearch = param.get("query"); 
  
    useEffect(() => {
        
    },[pusher,auth_status]);


  
    return (
        <div>

            <NavbarComponent />
            
                
            <Link to={`/app/user/dashboard`}><p>Dashboard</p></Link>
            <Link to={`/app/user/dashboard2`}><p>Dashboard2</p></Link>
            <Link to={`/app/user/dashboard3`}><p>Dashboard3</p></Link>
                
            
        </div>
    );

};

export default DashboardComponent;