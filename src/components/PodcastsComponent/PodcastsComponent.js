import './PodcastsComponent.css';
import React, { useState,useEffect } from 'react';
import { Helmet } from 'react-helmet';
import {Link,useNavigate} from "react-router-dom";
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { url_get_video_list,load_video_details_route } from '../../URLS';
import { app_title, updateProgressBar } from '../../extra';

export default function PodcastsComponent() {

  const[video_list,set_video_list] = useState([]);
  let navigate = useNavigate();
  let progress = 0;

  useEffect(() => {
    // document.title = app_title+" - Podcasts";
    // get_videos();
  },[]);

  // async function get_videos(){
  //   progress = 0;
  //   let interval = setInterval(()=>{
  //     progress += 10;
  //     updateProgressBar("inline-block",(progress));
  //   },300);

  //   try{
  //     let response = await fetch(`${url_get_video_list}`,{
  //       method:'POST'
  //     });
  //     let result = await response.json();
  //     if((result.status) && (result.content.length > 0)){
  //       set_video_list(result.content);
  //       clearInterval(interval);
  //       updateProgressBar("hidden",0);
  //     }
  //     else{
  //       clearInterval(interval);
  //       updateProgressBar("hidden",0);
  //     }
  //   }
  //   catch(e){
  //     clearInterval(interval);
  //     updateProgressBar("hidden",0);
  //   }
	// }

  // async function load_video_details(id){
  //   progress = 0;
  //   let interval = setInterval(()=>{
  //     progress += 10;
  //     updateProgressBar("inline-block",(progress));
  //   },300);

  //   try{
  //     let response = await fetch(`${load_video_details_route}`,{
  //       method:'POST',
  //       headers: {'Content-Type': 'application/x-www-form-urlencoded'},
  //       body: "video_name_identifier="+id
  //     });
  //     let result = await response.json();
  //     if((result.status) && (result.data !== null)){  
  //       navigate(`/app/play/${id}`,{state:{result}});
  //       clearInterval(interval);
  //       updateProgressBar("hidden",0);
  //     }
  //     else{
  //       clearInterval(interval);
  //       updateProgressBar("hidden",0);
  //     }
  //   }
  //   catch(e){
  //     clearInterval(interval);
  //     updateProgressBar("hidden",0);
  //   }
	// }

  // function get_video_details(index){
  //   // console.log(index);
  //   // console.log(video_list[index].video_name_identifier);
  //   load_video_details(video_list[index].video_name_identifier);
  // }

    
    return (
      <div>  
        <Helmet>
          <meta charSet="utf-8" />
          <title>{app_title} - Podcasts</title>
          {/* <!-- open graph tags for website customised for every page --> */}
          <meta property="og:title" content={`${app_title} - Podcasts`} />
          <meta property="og:url" content={window.location.href} />
          <meta property="og:image" content={`/app/logo_orig.png`} />
          <meta property="og:type" content="website" />
          <meta property="og:description" content={`Code Cabinet Studios Podcasts is the video player app for Code Cabinet Youtube channel`} />
          <meta property="og:locale" content="en_GB" />    
          {/* <!-- information for twitter:card for customised for every page --> */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:site" content="@styleprogssp" />
          <meta name="twitter:creator" content="@styleprogssp" />
          <meta name="twitter:title" content={`${app_title} - Podcasts`} />
          <meta name="twitter:description" content={`Code Cabinet Studios Podcasts is the video player app for Code Cabinet Youtube channel`} />
          <meta name="twitter:image" content={`/app/logo_orig.png`} />    
          {/* <!-- seo tags for web(Google search) --> */}
          <meta name="description" content={`Code Cabinet Studios Podcasts is the video player app for Code Cabinet Youtube channel`} />
          <meta name="keywords" content="artificial intelligence, machine learning, vikrama tech blog, software, web programming" />
          <meta name="robots" content="index, follow" />
          <meta name="author" content={`${app_title}`} />    
          {/* <!-- canonical tag for every page --> */}
          <link rel="canonical" href={window.location.href} />
        </Helmet>
        
        <NavbarComponent />

        <p style={style.msg}>Podcasts are yet to come.</p>

        {/* <div className="mt-20 mx-5 my-5 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {video_list.map((obj,i)=>{
            return (
              <div className='bg-transparent cursor-pointer rounded overflow-hidden shadow-lg transition-all hover:scale-105' onClick={()=>get_video_details(i)} key={i}>
                
                {/* <Link to={`/app/play/${obj.video_name_identifier}`}> */}
                
                {/* <div className="h-full">
                  <img className="w-full" src={(obj.thumbnail == null)?"/poster.png":obj.thumbnail} alt="Sunset in the mountains" />
                  <div className="px-6 py-4">
                    <div className="font-bold text-lg mb-1 dark:text-white">{(obj.video_name.length > 50)?obj.video_name.substr(0,50)+"...":obj.video_name}</div>
                    <p className="text-gray-700 text-base">
                      
                    </p>
                  </div>
                </div>
                
              </div>
            )
          })} */}
        {/*</div> */}

       

      </div> 
    )
}

const style = {
  msg:{
    fontSize : "20px",
    textAlign: "center",
    marginTop: "100px",
    color    : "var(--input_text_color)"
  }
};
