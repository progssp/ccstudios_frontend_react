import './HomePageComponent.css';
import React from 'react';
import {Link} from "react-router-dom";
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { url_get_video_list } from '../../URLS';
import SideVideoComponent from '../SideVideoComponent/SideVideoComponent';

export default class HomePageComponent extends React.Component {

  constructor(props){
    super(props);
    this.state = {
      msg: 'hello js',
      video_list: []
    };
  }

  componentDidMount(){
    fetch(url_get_video_list,{
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: '&call_func=load_videos'
    })
    .then(res => res.json())
    .then(data => {  
      console.log(data.length);    
      this.setState({video_list: this.state.video_list.concat(data)});      
    })
    .catch(err =>{
      console.log(err);
    });
  }

  render(){    
    return (
      <div>  
        <NavbarComponent />  

        {/* <br/><br/><br/>  */}
           
        <div className="mx-10 my-5 grid gap-2 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {this.state.video_list.map((obj,i)=>{
            return (
              <div className='bg-blue-50' key={obj.id}>
                
                <Link to={`/play/${obj.video_name_identifier}`} replace>
                  <div className="w-auto h-auto">
                    <img className="w-[100%]" src="/poster.png" alt="Sunset in the mountains" />
                    
                      <div className="font-bol">
                        <p className='font-bold text-left text-2xl'>{obj.video_name}</p>
                      </div>                      
                                        
                  </div>
                </Link>
                
                
                
              </div>
            )
          })}
        </div>

       

      </div>
        
      
    );
  }
}