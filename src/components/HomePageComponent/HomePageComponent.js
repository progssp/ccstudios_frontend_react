import './HomePageComponent.css';
import React, { useState,useEffect } from 'react';
import {Link,useNavigate} from "react-router-dom";
import { Helmet } from 'react-helmet';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { get_page_meta_data_route,url_get_video_list,load_video_details_route, main_route } from '../../URLS';
import { app_title, updateProgressBar } from '../../extra';

export default function  HomePageComponent() {

  const[video_list,set_video_list] = useState([]);
  const[page_meta_data,set_page_meta_data] = useState({});
  let navigate = useNavigate();
  let progress = 0;

  useEffect(() => {
    // document.title = app_title+" - Home";
   
    get_videos();
    //get_page_meta_data();
  },[]);

  async function get_videos(){
    progress = 0;
    let interval = setInterval(()=>{
      progress += 10;
      updateProgressBar("inline-block",(progress));
    },600);

    try{
      let response = await fetch(`${url_get_video_list}`,{
        method:'POST'
      });
      let result = await response.json();
      
      if((result.status) && (result.content.length > 0)){
        set_video_list(result.content);
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
      else{
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
    }
    catch(e){
      clearInterval(interval);
      updateProgressBar("hidden",0);
    }
	}
  
  async function get_page_meta_data(){
		let progress = 0;
		let interval = setInterval(updateProgressBar("inline-block",(progress+10)),500);

		try{
			let response = await fetch(`${get_page_meta_data_route}`,{
				method:'POST',
				headers: {'Content-Type': 'application/x-www-form-urlencoded'},
				body: "page_route=/app"
			});
			let result = await response.json();
			if((result.status) && (result.meta_details !== null)){
        // console.log(JSON.parse(result.meta_details.page_meta_data));
				set_page_meta_data(JSON.parse(result.meta_details.page_meta_data));
				// document.title = result.data.video_name;
			}
		}
		catch(e){}
		
		clearInterval(interval);
		updateProgressBar("hidden",0);
	}

  async function load_video_details(id){
    progress = 0;
    let interval = setInterval(()=>{
      progress += 10;
      updateProgressBar("inline-block",(progress));
    },300);

    try{
      let response = await fetch(`${load_video_details_route}`,{
        method:'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: "video_name_identifier="+id
      });
      let result = await response.json();
      if((result.status) && (result.data !== null)){  
        navigate(`/app/play/${id}`,{state:{result}});
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
      else{
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
    }
    catch(e){
      clearInterval(interval);
      updateProgressBar("hidden",0);
    }
	}

  function get_video_details(index){
    // console.log(index);
    // console.log(video_list[index].video_name_identifier);
    load_video_details(video_list[index].video_name_identifier);
  }

    
    return (
      <div>  
        <NavbarComponent />

        <div className="mt-20 mx-5 my-5 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {video_list.map((obj,i)=>{
            return (
              <div className='card_container' key={i}>
                
                <Link to={`/app/play/${obj.video_name_identifier}`}>
                  <div className="h-full">
                    <img loading='lazy' className="w-full" src={(obj.thumbnail == null)?"/poster.png":obj.thumbnail} alt="Sunset in the mountains" />
                    <div className="px-6 py-4">
                      <div className="vid_title">{(obj.video_name.length > 50)?obj.video_name.substr(0,50)+"...":obj.video_name}</div>
                      <p className="text-gray-700 text-base">
                        
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            )
          })}
        </div>

       

      </div> 
    )
}
