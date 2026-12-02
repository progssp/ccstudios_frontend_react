import './ContentComponent.css';
import {useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { usePusherSocket } from '../../contexts/SocketContext';
import { Link } from 'react-router-dom';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import UploadComponent from '../UploadComponent/UploadComponent';
import { frontend_user_content_route,get_user_content } from '../../URLS';


const ContentComponent = () => {

    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();
    const [user_content, set_user_content] = useState(
        []
    );

    let nav = useNavigate(); 
     
  
    useEffect(() => {
        get_user_uploaded_content();        
    },[]);

    async function get_user_uploaded_content(){
        try{
            const response = await fetch(get_user_content, {
                method: 'POST',
            });
            const result = await response.json();
            if(result.status){
                set_user_content((prev) => [...prev, ...result.content]);
            }            
        }
        catch(err){
            console.log(err);            
        }
    }


  
    return (
        <div>

            <NavbarComponent />

            <div className='w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-200 shadow-lg mt-10'>
            
                <table className='w-full border-collapse text-left text-sm'>
                    <thead className='border-b border-zinc-800 bg-zinc-900/70 text-xs uppercase tracking-wider text-zinc-400'>
                        <tr>
                            <th className='text-center'>#</th>
                            <th className='text-center'>Name</th>
                            <th className='text-center'>Thumbnail</th>
                            <th className='text-center'>Meta desc</th>
                            <th className='text-center'>Current Status</th>
                            <th className='text-center'>Last status update</th>
                        </tr>
                    </thead>                

                    <tbody>
                    {
                        (user_content.length === 0)?
                            (<tr><td colSpan={`6`}>No data</td></tr>)
                        :
                        user_content.map((content,index) => (
                            <tr className='border-zinc-200 p-1' key={index}>
                                <td>{parseInt(index)+1}</td>
                                <td className='w-28'><img loading='lazy' className="w-full" src={(content.thumbnail == null)?"https://res.cloudinary.com/nz9dyumv/image/upload/v1792133159/samples/food/dessert.jpg":content.thumbnail} alt="Sunset in the mountains" /></td>
                                <td className='text-center'>{content.video_name}</td>
                                <td>{JSON.parse(content.video_meta_details)}</td>
                                <td>{content.video_status}</td>
                                <td>{content.video_status_msg}</td>
                            </tr>
                        ))
                    }
                    </tbody>
                </table>

            </div>
            
        </div>
    );

};

export default ContentComponent;