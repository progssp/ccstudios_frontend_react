import React from "react";
import {Link} from "react-router-dom";
import { url_get_video_list } from "../../URLS";

export default class SideVideoComponent extends React.Component {
    constructor(props){
        super(props);
        this.state = {
            videos: []
        };

        this.load_videos = this.load_videos.bind(this);

        
    }

    componentDidMount(){
        this.load_videos();
    }


    load_videos = async ()=>{
		//load more videos
		try{
			var res = await fetch(url_get_video_list,{
				method: 'POST',
				headers: {
				'Content-Type': 'application/x-www-form-urlencoded'
				},
				body: `&call_func=load_videos&vid_to_leave=${this.props.vid_to_leave}`
			});
			var data = await res.json();
            this.setState({videos: this.state.videos.concat(data)});
		}		
		catch(err){
			// console.log(err);
		}
	}

    

    render(){
        if(this.state.videos.length > 0){
            return(
                <div className="grid grid-col-1 gap-0">
                    <h3 className="bg-gray-400 p-3">Related videos</h3>
                    {this.state.videos.map(obj => {
                        return(
                            <div key={obj.video_name_identifier} className='mt-3 bg-blue-50 w-[100%]'>
                                <a href={`/play/${obj.video_name_identifier}`}>
                                    <div className="w-auto h-auto">
                                        <img className="w-[100%]" src="/poster.png" alt="Sunset in the mountains" />
                                        
                                        <div className="font-bol">
                                            <p className='font-bold text-left text-2xl'>{obj.video_name}</p>
                                        </div>                      
                                                            
                                    </div>
                                </a>                                
                            </div>
                        )
                    })}
                    
                </div>
            );
        }
        else{
            return(
                <div><h3>no data</h3></div>
            );
        }
    }
}