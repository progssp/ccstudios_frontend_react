import './StartPageComponent.css';
import React, { useState,useEffect } from 'react';
import {Link,useNavigate} from "react-router-dom";
import { Helmet } from 'react-helmet';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { get_page_meta_data_route,url_get_video_list,load_video_details_route, main_route } from '../../URLS';
import { app_title, updateProgressBar } from '../../extra';

export default function StartPageComponent() {

  const [page_meta_data,set_page_meta_data] = useState({});

  useEffect(() => {
    get_page_meta_data();
  },[]);

  async function get_page_meta_data(){
		let progress = 0;
		let interval = setInterval(updateProgressBar("inline-block",(progress+10)),500);

		try{
			let response = await fetch(`${get_page_meta_data_route}`,{
				method:'POST',
				headers: {'Content-Type': 'application/x-www-form-urlencoded'},
				body: "page_route=root"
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
        
        <div class='bg-transparent flex flex-wrap justify-center h-screen mx-0 sm:mx-[15%] md:mx-[5%]'>      
          <div class="bg-transparent w-screen m-auto p-0">
              <div>
                  <div class="text-center">
                      <div class="text-center">
                          <p class="text-blue-500 dark:text-white font-bold text-[1.5em] sm:text-[2em] md:text-[3em]">Code Cabinet Studios</p>
                      </div>
                      <p class="text-blue-500 dark:text-white font-bold text-[1.2em] sm:text-[1.5em] md:text-[2.4em]">See code in action</p>
                      <p class="text-blue-500 dark:text-white font-bold text-[10px] sm:text-[15px] md:text-[1em]">Tap the logo to view the app</p>
                  </div>
                  
                  
                  <div class="flex justify-center mt-10">
                      <a href="/app">
                          <img src="/logo_orig.png" alt="code_cabinet_studios_logo" class="self-center w-full"/>
                      </a>
                  </div>
          
              </div>
          </div>            
        </div>
       

      </div> 
    )
}
