// import './NavbarComponent.css';
import {Link,useNavigate} from 'react-router-dom';
import { useEffect,useState } from 'react';
import Login from '../LoginComponent/Login';
import { check_auth_api_route,logout_api_route } from '../../URLS';
import "../../logo.svg";
import { MdFeaturedVideo, MdHome, MdPodcasts, MdSearch, MdVideocam } from 'react-icons/md';
import { FaHome, FaPodcast, FaVideo } from 'react-icons/fa';

const DownnavbarComponent = () => {  
  let nav = useNavigate();
  const[scroll,set_scroll] = useState(0);

  window.addEventListener("scroll",function(evt){
    if(document.getElementById("d_navbar") !== null){
        let scrollTop = parseInt(evt.target.scrollingElement.scrollTop);
        if(scrollTop > scroll){
            document.getElementById("d_navbar").classList.remove("bottom-0");
            document.getElementById("d_navbar").classList.add("bottom-[-100px]");
            document.getElementById("navbar").classList.remove("top-0");
            document.getElementById("navbar").classList.add("top-[-100px]");
        }
        else{
            document.getElementById("d_navbar").classList.add("bottom-0");
            document.getElementById("d_navbar").classList.remove("bottom-[-100px]");
            document.getElementById("navbar").classList.add("top-0");
            document.getElementById("navbar").classList.remove("top-[-100px]");
        }
        set_scroll(scrollTop);
    }
  });


  
  return (
    <div id="d_navbar" style={{"transition":"0.4s"}} className='fixed z-50 bottom-0 w-full md:hidden'>

        <div className='grid grid-cols-3 gap-0 w-full bg-blue-500 p-1'>
            
            <Link to={"/app"}>
                <div className='grid grid-cols-1 gap-1 place-items-center'>
                    <div>
                        <FaHome className='text-white text-lg'/>
                    </div>
                    <div>
                        <span className='text-white text-lg'>Home</span>
                    </div>
                </div>
            </Link>

            <Link to={"/app/podcasts"}>
                <div className='grid grid-cols-1 gap-1 place-items-center'>
                    <div>
                        <FaPodcast className='text-white text-lg'/>
                    </div>
                    <div>
                        <span className='text-white text-lg'>Podcasts</span>
                    </div>
                </div>
            </Link>

            <Link to={"/app/verticals"}>
                <div className='grid grid-cols-1 gap-1 place-items-center'>
                    <div>
                        <FaVideo className='text-white text-lg'/>
                    </div>
                    <div>
                        <span className='text-white text-lg'>Verticals</span>
                    </div>
                </div>
            </Link>
            
        </div>
    </div>    
  );

};

export default DownnavbarComponent;