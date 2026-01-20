import './SearchComponent.css';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { load_video_details_route, search_route } from '../../URLS';
import { app_title, updateProgressBar } from '../../extra';
import NavbarComponent from '../NavbarComponent/NavbarComponent';

const SearchComponent = () => {  
  
  let navigate = useNavigate();
  const[param] = useSearchParams("");
  const activeSearch = param.get("query");

  const [video_list,set_video_list] = useState([]);
  const [loading,set_loading] = useState(false);
  
  useEffect(() => {
    if ((activeSearch !== null)&&(activeSearch !== undefined)) {
      // console.log(activeSearch);
      get_video(activeSearch);
      document.title = activeSearch;
      document.getElementById("search_tf").value = activeSearch;
    }
  },[activeSearch]
  );

  async function get_video(query){
    let progress = 0;
    let interval = setInterval(()=>{
      progress += 5;
      updateProgressBar("inline-block",(progress));
    },600);
    set_loading(true);

    try{
      let response = await fetch(`${search_route}`,{
        method:'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: `query=${query}`
      });
      let result = await response.json();
      if((result.status) && (result.data.length > 0)){
        set_video_list(result.data);
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
      else{
        set_video_list([]);
        clearInterval(interval);
        updateProgressBar("hidden",0);
      }
      set_loading(false);
    }
    catch(e){
      set_loading(false);
      clearInterval(interval);
      updateProgressBar("hidden",0);
    }
	}

  async function load_video_details(id){
    let progress = 0;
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
        <NavbarComponent/>
        
        {/* <p className='text-white'>phrase: {param.get("query")}</p> */}
        {
          (loading)?
          (<div className='mt-20 flex flex-wrap justify-center align-middle'>
            <img src="/app/6.gif" alt={`${app_title} - loader`} className='w-[100px]' />
          </div>)
          :
          (video_list.length > 0)?
          <div className="mt-14 mx-5 my-5 grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {video_list.map((obj,i)=>{
              return (
                <div className='card_container' onClick={()=>get_video_details(i)} key={obj.id}>
                  
                  <div className="rounded overflow-hidden shadow-lg h-full">
                    <img className="w-full" src={(obj.thumbnail == null)?"/poster.png":obj.thumbnail} alt="Sunset in the mountains" />
                    <div className="px-6 py-4">
                      <div className="vid_title">{obj.video_name}</div>
                      <p className="text-gray-700 text-base"></p>
                    </div>
                  </div>
                                  
                </div>
              )
            })}
          </div>
          :
          <div className='mt-20 flex flex-wrap justify-center align-middle'>
            <span style={{"color":"var(--input_text_color)","fontSize":"20px"}}>No data found with query: {activeSearch}</span>
          </div>
        }
    </div>    
  );

};

export default SearchComponent;