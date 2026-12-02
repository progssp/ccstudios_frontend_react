import './DashboardComponent.css';
import {useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { usePusherSocket } from '../../contexts/SocketContext';
import { Link } from 'react-router-dom';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import UploadComponent from '../UploadComponent/UploadComponent';
import { frontend_user_content_route } from '../../URLS';


const DashboardComponent = () => {

    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();
    const [upload_modal_display, set_upload_modal_display] = useState('hidden');

    let nav = useNavigate(); 
    const [param] = useSearchParams("");
    let activeSearch = param.get("query"); 
  
    useEffect(() => {
        
    },[pusher,auth_status]);


  
    return (
        <div>

            <NavbarComponent />
            
            <button className='mt-10 p-1 rounded-md text-md bg-normal_btn_bgcolor text-normal_btn_text_color' onClick={() => set_upload_modal_display('')}>Upload</button>

            <Link to={frontend_user_content_route}>
                <button className='mt-10 p-1 rounded-md text-md bg-normal_btn_bgcolor text-normal_btn_text_color'>Content</button>
            </Link>

            <UploadComponent view={upload_modal_display} onClose={() => set_upload_modal_display('hidden')} />
                
            
        </div>
    );

};

export default DashboardComponent;