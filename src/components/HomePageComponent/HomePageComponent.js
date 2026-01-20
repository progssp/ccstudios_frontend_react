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
    // console.log(window);
    get_videos();
    get_page_meta_data();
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
        <Helmet>
          <meta charSet="utf-8" />
          <title>{page_meta_data.page_title}</title>
          {/* <!-- open graph tags for website customised for every page --> */}
          <meta property="og:title" content={page_meta_data.og_title} />
          <meta property="og:url" content={`${window.location.origin}${page_meta_data.og_url}`} />
          <meta property="og:image" content={`${window.location.origin}${page_meta_data.og_image}`} />
          <meta property="og:type" content="website" />
          <meta property="og:description" content={`${page_meta_data.og_description}`} />
          <meta property="og:locale" content="en_GB" />    
          {/* <!-- information for twitter:card for customised for every page --> */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:site" content="@styleprogssp" />
          <meta name="twitter:creator" content="@styleprogssp" />
          <meta name="twitter:title" content={`${page_meta_data.tw_title}`} />
          <meta name="twitter:description" content={`${page_meta_data.tw_description}`} />
          <meta name="twitter:image" content={`${window.location.origin}${page_meta_data.tw_image}`} />    
          {/* <!-- seo tags for web(Google search) --> */}
          <meta name="description" content={`${page_meta_data.page_description}`} />
          <meta name="keywords" content={`${page_meta_data.page_keywords}`} />
          <meta name="robots" content={`${page_meta_data.page_robots}`} />
          <meta name="author" content={`${page_meta_data.page_author}`} />    
          {/* <!-- canonical tag for every page --> */}
          <link rel="canonical" href={`${window.location.origin}${page_meta_data.canonical}`} />
        </Helmet>
        
        <NavbarComponent />

        <div className="mt-20 mx-5 my-5 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {video_list.map((obj,i)=>{
            return (
              <div className='card_container' onClick={()=>get_video_details(i)} key={i}>
                
                
                <div className="h-full">
                  <img loading='lazy' className="w-full" src={(obj.thumbnail == null)?"/poster.png":obj.thumbnail} alt="Sunset in the mountains" />
                  <div className="px-6 py-4">
                    <div className="vid_title">{(obj.video_name.length > 50)?obj.video_name.substr(0,50)+"...":obj.video_name}</div>
                    <p className="text-gray-700 text-base">
                      
                    </p>
                  </div>
                </div>
                
              </div>
            )
          })}
        </div>

       

      </div> 
    )
}
