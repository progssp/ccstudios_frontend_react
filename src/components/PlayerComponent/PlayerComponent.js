import React, {useEffect,useState,useRef} from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { load_video_details_route, test_thumbnail_route } from '../../URLS';
import './player.css';
import SideVideoComponent from '../SideVideoComponent/SideVideoComponent';
import { FaPlay,FaExpand,FaCompress, FaPause } from 'react-icons/fa';
import Hls from 'hls.js';
import { updateProgressBar,updateElement, updateElementHTML } from '../../extra';

export default function PlayerComponent() {
	let {id} = useParams();
	const[video_details,set_video_details] = useState({});
	const[page_meta_data,set_page_meta_data] = useState({});
	const[player_message,set_player_messgae] = useState();

	const[levels,set_levels] = useState([]);
	const[selected_level,set_selected_level] = useState(-1);
	const[auto_current_height,set_auto_current_height] = useState(null);
	const[is_hls_supported,set_is_hls_supported] = useState(true);
	const videoRef = useRef(null);
	const hlsRef = useRef(null);
	let {state} = useLocation();
	
	let hls = null;

	let vidElement           = null;
	let loader_overlay       = null;
	let seekbar              = null;
	let stream_slider        = null;
	let current_slider       = null;
	let full_screen_btn      = null;
	let exit_full_screen_btn = null;
	let current_time_label   = null;
	let duration_label       = null;
	let main                 = null
	let timestamp_label      = null;
	let head_btn             = null;
	let play_btn             = null;
	let pause_btn            = null;
	let overlay_controls_top = null;
	let overlay_controls_bottom = null;

	let timeout = null;
	
	useEffect(() => {

		set_levels([]);
		set_selected_level(-1);
		set_auto_current_height(null);

		
		if((state === undefined)||(state === null)){
			
		}
		else{
			set_video_details(state.result.data);
			set_page_meta_data(JSON.parse(state.result.data.video_meta_details));
			// console.log(JSON.parse(state.result.data.video_meta_details));
			// document.title = state.result.data.video_name;
		}
		window.scrollTo(0,0);

		
		// eslint-disable-next-line
		
		// vidElement           = (document.getElementById('video_cont'));
		vidElement = videoRef.current;
		loader_overlay       = (document.getElementById('loader_overlay'));
		seekbar              = (document.getElementById('seekbar'));
		stream_slider        = (document.getElementById("stream_slider"));
		current_slider       = (document.getElementById("current_slider"));
		full_screen_btn      = (document.getElementById("full_screen_btn"));
		exit_full_screen_btn = (document.getElementById("exit_full_screen_btn"));
		current_time_label   = (document.getElementById("current_time_label"));
		duration_label       = (document.getElementById("duration_label"));
		main                 = (document.getElementById("main"));
		timestamp_label      = (document.getElementById("timestamp_label"));
		head_btn             = (document.getElementById("head_btn"));
		play_btn             = (document.getElementById('play_btn'));
		pause_btn            = (document.getElementById('pause_btn'));
		overlay_controls_bottom     = (document.getElementById('overlay_controls_bottom'));
		overlay_controls_top     = (document.getElementById('overlay_controls_top'));

		vidElement.src = null;
		play_btn.classList.add("inline-block");
		play_btn.classList.remove("hidden");
		pause_btn.classList.remove("inline-block");
		pause_btn.classList.add("hidden");
		stream_slider.style.width  = 0;
		current_slider.style.width  = 0;

		vidElement.addEventListener('loadstart',handle);
		vidElement.addEventListener('loadeddata',handle);
		vidElement.addEventListener('canplay',handle);
		vidElement.addEventListener('canplaythrough',handle);
		vidElement.addEventListener('durationchange',handle);
		vidElement.addEventListener('load',handle);
		vidElement.addEventListener('seeking',handle);
		vidElement.addEventListener('waiting',handle);
		vidElement.addEventListener('seeked',handle);
		vidElement.addEventListener('timeupdate',update_time);
		vidElement.addEventListener('play',update_player_status);
		vidElement.addEventListener('pause',update_player_status);
		main.addEventListener('mousemove',handle);
		main.addEventListener('mouseout',handle);
		main.addEventListener('mouseover',handle);
		main.addEventListener('mouseenter',handle);
		main.addEventListener('mouseleave',handle);		

		full_screen_btn.addEventListener('click',full_screen);
		// exit_full_screen_btn.addEventListener('click',exit_full_screen);
		seekbar.addEventListener('mousemove',seekbar_mouse_move);
		seekbar.addEventListener('mouseleave',seekbar_mouse_leave);
		seekbar.addEventListener('click',seekbar_mouse_click);
		play_btn.addEventListener('click',play_btn_click);
		pause_btn.addEventListener('click',pause_btn_click);

		// load_video_details();
		
		load_video_details();

		return() => {
			if(hls){
				hls.destroy();
				hlsRef.current = null;
			}
		};
		
	},[id]);

	async function load_video_details(){
		let progress = 0;
		let interval = setInterval(updateProgressBar("inline-block",(progress+10)),500);

		try{
			updateElement("loader","block");
			set_player_messgae();
			let response = await fetch(`${load_video_details_route}`,{
				method:'POST',
				headers: {'Content-Type': 'application/x-www-form-urlencoded'},
				body: "video_name_identifier="+id
			});
			let result = await response.json();			
			
			if((result.status) && (result.data !== null)){
				set_video_details(result.data);
				set_page_meta_data((result.data.video_meta_details));
				if(Hls.isSupported()) {
					set_is_hls_supported(true);
					hls = new Hls({
						maxBufferLength: 30,
						enableWorker: true,
						lawLatencyMode: false
					});
					hlsRef.current = hls;
					// hls.loadSource('https://weymvgdvhebsmjeqtpmb.supabase.co/storage/v1/object/public/ccstudios_stream_bucket/'+result.data.video_stream_path);
					hls.loadSource(result.data.video_stream_path);
					hls.attachMedia(vidElement);
					
					
					hls.on(Hls.Events.MANIFEST_PARSED,function(event, data) {
						console.log('parsed');
						vidElement.addEventListener('progress',get_progress);
						vidElement.addEventListener('seeked',get_progress);

						const levels = data.levels.map((level,index)=>({
							index,
							height: level.height,
							bitrate: level.bitrate,
							label: level.height?`${level.height}p (${(level.bitrate/1000000).toFixed(1)} Mbps)`:`Level ${index}`
						}));

						set_levels(levels);
						
						
					});

					hls.on(Hls.Events.LEVEL_SWITCHED,function(event, data) {
						const active_level = hls.levels[data.level];
						if(active_level?.height){
							set_auto_current_height(active_level.height);
						}					
					});
				}
				else if (vidElement.canPlayType('application/vnd.apple.mpegurl')) {
					vidElement.src = '/videos/m3u8/stream/output.m3u8';
					vidElement.addEventListener('canplay',function() {
						vidElement.play();
					});
				}
			}
		}
		catch(e){
			updateElement("loader","hidden");	
			set_player_messgae("Playback failed. Try again later!");		
			console.error(e);			
		}
		
		clearInterval(interval);
		updateProgressBar("hidden",0);
	}

	function full_screen(evt){
		main.requestFullscreen();
		if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)){
			// true for mobile device
        	window.screen.orientation.lock("landscape-primary");
			full_screen_btn.style.display = "none";
			exit_full_screen_btn.style.display = "inline-block";
		}
		else{
			// false for not mobile device
			full_screen_btn.style.display = "none";
			exit_full_screen_btn.style.display = "inline-block";
		}
		
	};

    function exit_full_screen(evt){
		if(document.fullscreenElement){
			document.exitFullscreen();
		}
		if(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)){
			// true for mobile device
			document.getElementById("full_screen_btn").style.display = "inline-block";
			document.getElementById("exit_full_screen_btn").style.display = "none";
        	window.screen.orientation.lock("portrait-primary");
		}
		else{
			// false for not mobile device
			document.getElementById("full_screen_btn").style.display = "inline-block";
			document.getElementById("exit_full_screen_btn").style.display = "none";
		}
	};
        
	function handle(e){
		// console.log('event: ' + e.type);
		// console.log(e.target.parentElement.id);
		if((e.type.toString() === "waiting")||(e.type.toString() === "seeking")){
			updateElement("loader_overlay","block");
		}
		else if((e.type.toString() === "loadstart")){
			updateElement("loader_overlay","block");
		}
		else if((e.type.toString() === "loadeddata")){
			updateElement("loader_overlay","hidden");
		}
		else if((e.type === "canplaythrough")){
			// vidElement.play();
			updateElement("loader_overlay","hidden");
			// pause_btn.style.display = "none";
			// play_btn.style.display = "inline";
		}
		else if((e.type.toString() === "durationchange")){
			
			let min = Math.floor((e.target.duration) / 60);
			let sec = Math.floor((e.target.duration) % 60);
			if(min.toString().length === 1){min = "0"+min;}
			if(sec.toString().length === 1){sec = "0"+sec;}
			duration_label.innerHTML = min+":"+sec;
		}
		else if((e.type.toString() === "mousemove")){
			updateElementHTML("overlay_controls_bottom","block");
			updateElementHTML("overlay_controls_top","block");
			clearTimeout(timeout);
			timeout = setTimeout(function(){
				updateElementHTML("overlay_controls_bottom","none");
				updateElementHTML("overlay_controls_top","none");
			}, 8000);
		}
		else if((e.type.toString() === "mouseleave")){
			updateElementHTML("overlay_controls_bottom","none");
			updateElementHTML("overlay_controls_top","none");
		}         
	}

	function get_progress(e){
		
		try{
			var buffered = e.target.buffered.end((e.target.buffered.length-1));
			var duration = e.target.duration;
			var buffered_percentage = (buffered / duration) * 100;
			// let seekbar_width = (seekbar.clientWidth);
			// let cur_buffer_perc_from_client_wid = (buffered_percentage * (seekbar_width/100));
			// console.log(cur_buffer_perc_from_client_wid);
			stream_slider.style.width = buffered_percentage+"%";
			// console.log("buffered: " + buffered);
			// console.log("duration: " + duration);
			// console.log("buffered%: " + buffered_percentage);
			// console.log(buffered);
		}
		catch(e){
			console.error(e);			
		}
	}

	function update_time(evt){
		let cur_time = evt.target.currentTime;
		let duration = evt.target.duration; 
		
		         
		let seek_perc = ((cur_time/duration) * 100);
		// let seekbar_width = (seekbar.clientWidth);
		// let cur_seek_perc_from_client_wid = (seek_perc * (seekbar_width/100));
		let min = Math.floor(cur_time/60);
		if(min.toString().length === 1){
			min = ("0"+min);
		}
		let sec = Math.floor(cur_time % 60);
		if(sec.toString().length === 1){
			sec = ("0"+sec);
		}
		current_time_label.innerHTML= min+":"+sec;
		
		
		current_slider.style.width = seek_perc+"%";
		if(seek_perc > 90){
			head_btn.style.right = "-5px";
		}
		else{
			head_btn.style.right = "-14px";
		}
	}

	function update_player_status(evt){
		if(evt.target.paused){
			play_btn.classList.remove("hidden");
			pause_btn.classList.add("hidden");
		}
		else{            
			play_btn.classList.add("hidden");
			pause_btn.classList.remove("hidden");
		}
	}



	function seekbar_mouse_move(evt){  
		// console.log(evt);      
		let m_pos = (evt.clientX);
		// console.log("posX: " + m_pos);
		let seekbar_width = (seekbar.clientWidth);
		if(window.innerWidth >= 768){m_pos = m_pos - 4;}
		
		// console.log("clientwid: " + seekbar_width);
		if(m_pos <= 0){m_pos = 0;}
		if(m_pos >= seekbar_width){m_pos = seekbar_width;}
		let seek_perc = ((m_pos/seekbar_width) * 100);
		let cur_time_from_duration = (seek_perc * (vidElement.duration/100));
		let min = Math.floor(cur_time_from_duration / 60);
		let sec = Math.floor(cur_time_from_duration % 60);
		if(min.toString().length === 1){min = "0"+min;}
		if(sec.toString().length === 1){sec = "0"+sec;}

		seekbar.style.height = "15px";
		head_btn.style.display = "block";

		timestamp_label.style.display = "block"; 
		timestamp_label.innerHTML = min+":"+sec
		if(seek_perc > 90){
			timestamp_label.style.left = (seek_perc-3)+"%";
		}         
		else if(seek_perc <= 20){
			timestamp_label.style.left = "40px";
		}   
		else{
			timestamp_label.style.left = (seek_perc)+"%";
		}     
	};

	function seekbar_mouse_leave(evt){
		timestamp_label.style.display = "none";
		seekbar.style.height = "8px";
		head_btn.style.display = "none";
	};

	function seekbar_mouse_click(evt){  
		// console.log("clicked");      
		let m_pos = (evt.clientX);
		let seekbar_width = (seekbar.clientWidth);
		if(window.innerWidth >= 768){m_pos = m_pos - 4;}
		if(m_pos <= 0){m_pos = 0;}	
		if(m_pos >= seekbar_width){m_pos = seekbar_width;}
		let seek_perc = ((m_pos/seekbar_width) * 100);
		let cur_time_from_duration = (seek_perc * (vidElement.duration/100));
		let s_perc = ((cur_time_from_duration/vidElement.duration) * 100);
		
		current_slider.style.width = s_perc+"%";

		// console.log(cur_time_from_duration);
		// console.log(min+":"+sec);
		vidElement.currentTime = cur_time_from_duration;
	};

	
	function play_btn_click(e){
		// console.log(e);
		// console.log(e.target.parentElement.parentElement.id);
		if((e.target.id.toString() === "play_btn")||(e.target.parentElement.id.toString() === "play_btn")||(e.target.parentElement.parentElement.id.toString() === "play_btn")){
			// console.log("got id");
			if(vidElement.paused){
				vidElement.play();
			}
		}
	};

	function pause_btn_click(e){
		if((e.target.id.toString() === "pause_btn")||(e.target.parentElement.id.toString() === "pause_btn")||(e.target.parentElement.parentElement.id.toString() === "pause_btn")){
			// console.log("true con");
			if(!vidElement.paused){
				vidElement.pause();
			}
		}          
	};

	function handle_res_change(evt){
		const level_index = Number(evt.target.value);
		set_selected_level(level_index);

		if(hlsRef.current){
			hlsRef.current.currentLevel = level_index;
		}
	}


      
  
 
  
	return (
		<div>
			<NavbarComponent />


			<div className='mt-14 mx-1 grid grid-cols-12 gap-0 place-items-start'>

				<div className='col-span-12 md:col-span-9 w-full'>
					<div className='grid grid-cols-1 gap-1 place-items-start w-full'>

						<div id="main" className="main_container">
							<div id="loader_overlay" className="flex flex-col flex-wrap items-center content-center justify-center px-1 z-20 absolute top-0 w-[100%] h-[100%] bg-black/[.6]">
								<img id="loader" alt="" src="/app/images/loader.gif" className='self-center w-[50px] h-[50px]' />							
								<div className={`${player_message?'block':'hidden'} bg-white p-2 text-xl text-red-600`}><span>{player_message}</span></div>
							</div>

							
							<video ref={videoRef} className='w-full h-full' id='video_cont' poster={(video_details.thumbnail === null)?test_thumbnail_route:video_details.thumbnail}>
							</video>

							{/* div for hiding right click on player */}
							<div className="px-1 z-20 absolute top-0 w-[100%] h-[100%] bg-transparent"></div>

							<div id="overlay_controls_bottom" className="overlay_controls_bottom">
								
								<div id="seekbar" className="seekbar_controls">
									<div id="total" className="total"></div>
									<div id="stream_slider" className="stream_slider"></div>            
									<div id="current_slider" className="current_slider">
										<div className="head_btn" id="head_btn"></div>
									</div>
								
									<label id="timestamp_label" className="timestamp_label"></label>
								</div>
								
								
								<div id="vid_controls" className="vid_controls">	
									<button id='play_btn' className='btn'>
										<FaPlay/>
									</button>
									<button id='pause_btn' className='btn'><FaPause /></button>
								</div>
								<div className='vid_controls'>
									<span id="current_time_label" style={{"marginLeft":"20px","color":"white"}}>00:00</span>
									<span style={{"color":"white"}}>/</span>            
									<span id="duration_label" style={{"color":"white"}}>00:00</span>
								</div>
								<div className="vid_controls" style={{"float":"right"}}>
									<button id="full_screen_btn" className='btn'><FaExpand /></button>
									<button onClick={exit_full_screen} id="exit_full_screen_btn" className='btn hidden'><FaCompress /></button>
								</div>
								{is_hls_supported && levels.length > 0 && (
									<div className="vid_controls" style={{"float":"right"}}>
										<select id="res_select" value={selected_level} onChange={handle_res_change}>
											<option value={-1}>{auto_current_height?`Auto (${auto_current_height}p)`:`Auto`}</option>
											{levels.map((level)=>(
												<option key={level.index} value={level.index}>{level.label}</option>
											))}
										</select>
									</div>
								)}
								
								
								
							</div> 
							
							<div id="overlay_controls_top" className='overlay_controls_top'>
								<span className='text-white text-lg'>{video_details.video_name}</span>
							</div>
							
							
						</div>
						
						<div>
							<span className='video_title'>{video_details.video_name}</span>
						</div>
						<div>
							<span className='video_desc'>{(page_meta_data !== null)?page_meta_data.video_desc:'no desc'}</span>
						</div>

					</div>		
				</div>
				
				<SideVideoComponent vid_to_leave={id} />
				

			</div>
		
		</div>
	);
  
}