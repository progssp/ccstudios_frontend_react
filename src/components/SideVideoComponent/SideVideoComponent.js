import React, { useEffect, useState } from "react";
import {Link,useNavigate, useParams} from "react-router-dom";
import { url_get_video_list,load_video_details_route, test_thumbnail_route } from "../../URLS";
import { updateProgressBar } from "../../extra";
import "./SideVideoComponent.css";

export default function SideVideoComponent() {
    let navigate = useNavigate();
    let {id} = useParams();
    const[video_list, set_video_list] = useState([]);
    

    useEffect(()=>{
        // console.log("ran");
        fetch(url_get_video_list,{
            method: 'POST',
          })
          .then(res => res.json())
          .then(data => {  
            // console.log(data);    
            set_video_list(data.content);
          })
          .catch(err =>{
            // console.log(err);
          });
    },[]);


    async function load_videos(){
		//load more videos
		try{
			var res = await fetch(url_get_video_list,{
				method: 'POST',
				headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
				},
				body: `vid_to_leave=${this.props.vid_to_leave}`
			});
			var data = await res.json();
            set_video_list(data.content);
		}		
		catch(err){
			// console.log(err);
		}
	}

    async function load_video_details(id){
        let progress = 0;
        let interval = setInterval(updateProgressBar("inline-block",(progress+10)),500);

        let response = await fetch(`${load_video_details_route}`,{
            method:'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: "video_name_identifier="+id
        });
        let result = await response.json();
        if((result.status) && (result.data !== null)){ 
            // console.log('its time to nav');     
            navigate(`/app/play/${id}`,{state:{result}});
            clearInterval(interval);
            updateProgressBar("hidden",0);
        }
        else{
            clearInterval(interval);
            updateProgressBar("hidden",0);
        }
    }
    
    function get_video_details(index){
    // console.log(index);
    // console.log(video_list[index].video_name_identifier);
    load_video_details(video_list[index].video_name_identifier);
    }

    

    
        
    return(
        <div className="w-full hidden mx-1 md:inline-block md:col-span-3 bg-transparent">
            <h3 className="other_vid_h">Other videos</h3>
            {video_list.map((obj,i) => {
                return(
                    <div className='side_video_card_container' key={obj.id} onClick={()=>get_video_details(i)}>
                        <Link to={`/app/play/${obj.video_name_identifier}`}>
                            <div className="rounded overflow-hidden shadow-lg">
                                <img className="w-full" src={(obj.thumbnail === null)?test_thumbnail_route:obj.thumbnail} alt={obj.video_name} />
                                <div className="px-6 py-4">
                                    <div className="vid_title">{obj.video_name}</div>
                                    <p className="text-gray-700 text-base">
                                        
                                    </p>
                                </div>
                            </div>              
                        </Link>
                    </div>
                )
            })}
            
        </div>
    );
        
    
}