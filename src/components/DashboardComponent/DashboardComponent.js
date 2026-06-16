import './DashboardComponent.css';
import {useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { usePusherSocket } from '../../contexts/SocketContext';
import { Link } from 'react-router-dom';


const DashboardComponent = () => {

    const echo = usePusherSocket();

    let nav = useNavigate(); 
    const [param] = useSearchParams("");
    let activeSearch = param.get("query"); 
  

    const [auth_status,set_auth_status] = useState(null);
    const [user,set_user] = useState({});
  
    useEffect(() => {
        
    },[echo]);


  
    return (
        <div>
            {(!echo)?(
                <div>
                    <p>connecting...</p>
                </div>
            )
            :
            (
                <div>
                    <Link to={`/app/user/dashboard`}><p>Dashboard</p></Link>
                    <Link to={`/app/user/dashboard2`}><p>Dashboard2</p></Link>
                    <Link to={`/app/user/dashboard3`}><p>Dashboard3</p></Link>
                </div>
            )}
        </div>
    );

};

export default DashboardComponent;