import React, {useEffect} from 'react';
import { useParams } from 'react-router-dom';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { url_get_video_list } from '../../URLS';
import './player.css';
import SideVideoComponent from '../SideVideoComponent/SideVideoComponent';
import { MdPlayCircle,MdPauseCircle,MdReplayCircleFilled,MdVolumeOff,MdVolumeUp } from 'react-icons/md';


export default function PlayerComponent() {
	let {id} = useParams();
	
	//all elements init as null
	var vidElement,loader_overlay = null;	
	var play_btn,pause_btn,mute_btn,un_mute_btn,replay_btn = null;	
	var vid_controls = null;	
	var default_track_progress = null;
	var buffer_track_progress = null;
	var played_track_progress = null;
	var current_time_heading = null;
	var total_time_heading = null;
	var progressive_buffer = [];

	//vars for playing video
	var buffered_bytes = 0;
	var initial_buffer = 524288;
	var local_buffer = (1048576);//1048576;//2097152;
	var total_content_length = 0;
	var vid_title = `${id}.webm`;
	var req_url = `${url_get_video_list}?call_func=file_real_stream&vid=${id}`;
	var duration = 0;
	var delta = 0;
	var vid_blob = null;
	var vid_timer = 0;
	var sourceBuffer = null;
	var mediaSource = null;
	
	//hook for componentdidmount
	useEffect(() => {

		//assign elements reference to vars above
		vidElement = document.getElementById('video_cont');
		loader_overlay = document.getElementById('loader_overlay');
		replay_btn = document.getElementById('rePlayBtn');
		// seekbar = document.getElementById('dur');
		play_btn = document.getElementById('playBtn');
		pause_btn = document.getElementById('pauseBtn');
		// custom_controls = document.getElementById('custom_controls');
		vid_controls = document.getElementById('vid_controls');
		mute_btn = document.getElementById('muteBtn');
		un_mute_btn = document.getElementById('unMuteBtn');
		default_track_progress = document.getElementById('default_track_progress');
		buffer_track_progress = document.getElementById('buffer_track_progress');
		played_track_progress = document.getElementById('played_track_progress');
		current_time_heading = document.getElementById('current_time_heading');
		total_time_heading = document.getElementById('total_time_heading');



		mediaSource = new MediaSource();
		vidElement.src = URL.createObjectURL(mediaSource);

		setSourceBuffer();

		

		// trigger for fetching next buffer
		vidElement.addEventListener('waiting',async () => {
			if(progressive_buffer.length == 0){
				if((buffered_bytes) == (total_content_length-1)){
					log_msg('buffer complete');
					return;
				}
				if((buffered_bytes+local_buffer) > total_content_length){
					try{
						var response = await fetch(req_url,{
							headers: {
								'Range': 'bytes='+(buffered_bytes+1)+"-"+(total_content_length),
								'vid_title': vid_title
								// 'Range': 'bytes=1048577-2097152'
							}
						});
						vid_blob = await response.blob();
						var vid_buff = await vid_blob.arrayBuffer();
	
						progressive_buffer.push(vid_buff);
	
						var remaining_bytes = total_content_length - (buffered_bytes+1);
						
						(buffered_bytes) = (buffered_bytes) + (remaining_bytes);
					}
					catch(ex){
						log_msg('end buffer append err: '+ex);
					}
				}
				else {
					// log_msg(`start : ${parseInt(buffered_bytes+1)}`);
					try{
						var response = await fetch(req_url,{
							headers: {
								'Range': 'bytes='+(buffered_bytes+1)+"-"+(buffered_bytes+local_buffer),
								'vid_title': vid_title
								// 'Range': 'bytes=1048577-2097152'
							}
						});
						vid_blob = await response.blob();
						var vid_buff = await vid_blob.arrayBuffer();
						
						progressive_buffer.push(vid_buff);
	
						// if(!sourceBuffer.updating){
						// 	// log_msg('not updating');
						// 	sourceBuffer.appendBuffer(vid_buff);
						// }
						(buffered_bytes) = (buffered_bytes) + (local_buffer);
					}
					catch(ex){
						log_msg('mid buffer append err: '+ex);
					}
				}
				//calculate % of buffered part
				var percent = parseFloat((buffered_bytes/total_content_length)*100);
				buffer_track_progress.style.width = percent+"%";
			}
			else{
				try{
					if(!sourceBuffer.updating){
						// log_msg('not updating');
						sourceBuffer.appendBuffer(progressive_buffer[0]);
						progressive_buffer = [];
					}
				}catch(ex){
					//console.log(req_url+", length!=0 append error: "+ex);
				}
				if((buffered_bytes) == (total_content_length-1)){
					log_msg('buffer complete');
					return;
				}
				if((buffered_bytes+local_buffer) > total_content_length){
					try{
						var response = await fetch(req_url,{
							headers: {
								'Range': 'bytes='+(buffered_bytes+1)+"-"+(total_content_length),
								'vid_title': vid_title
								// 'Range': 'bytes=1048577-2097152'
							}
						});
						vid_blob = await response.blob();
						var vid_buff = await vid_blob.arrayBuffer();
	
						progressive_buffer.push(vid_buff);
	
						var remaining_bytes = total_content_length - (buffered_bytes+1);
						
						(buffered_bytes) = (buffered_bytes) + (remaining_bytes);
					}
					catch(ex){
						log_msg('end buffer append err: '+ex);
					}
				}
				else {
					// log_msg(`start : ${parseInt(buffered_bytes+1)}`);
					try{
						var response = await fetch(req_url,{
							headers: {
								'Range': 'bytes='+(buffered_bytes+1)+"-"+(buffered_bytes+local_buffer),
								'vid_title': vid_title
								// 'Range': 'bytes=1048577-2097152'
							}
						});
						vid_blob = await response.blob();
						var vid_buff = await vid_blob.arrayBuffer();
						
						progressive_buffer.push(vid_buff);
	
						// if(!sourceBuffer.updating){
						// 	// log_msg('not updating');
						// 	sourceBuffer.appendBuffer(vid_buff);
						// }
						(buffered_bytes) = (buffered_bytes) + (local_buffer);
					}
					catch(ex){
						log_msg('mid buffer append err: '+ex);
					}
				}
				//calculate % of buffered part
				var percent = parseFloat((buffered_bytes/total_content_length)*100);
				buffer_track_progress.style.width = percent+"%";
			}
			
			
		});


		// event handler function for updating current playing time
		vidElement.addEventListener('timeupdate',() => {

			var currentTime = parseInt(vidElement.currentTime);
			var duration = parseInt(vidElement.duration);

			if(currentTime == (duration-1)){
				vidElement.currentTime = vidElement.duration;
				vidElement.pause();
				replay_btn.classList.remove('hidden');
				play_btn.classList.add('hidden');
				pause_btn.classList.add('hidden');

				//set current playing time
				var tim = parseInt(vidElement.duration);
				var min = parseInt(tim/60);
				var sec = parseInt(tim%60);
				if(sec.toString().length == 1){
					sec = `0${sec}`;
				}
				f_time = `${min}:${sec}`;
				current_time_heading.innerHTML = f_time;

				played_track_progress.style.width = "100%";
			}
			else{
				var currentTimeForProgress = parseFloat(vidElement.currentTime);
				var durationForProgress = parseFloat(vidElement.duration);
				var progressInPercent = ((currentTimeForProgress/durationForProgress) * (100));			
				played_track_progress.style.width = progressInPercent+"%";

				//set current playing time
				var tim = parseInt(vidElement.currentTime);
				var min = parseInt(tim/60);
				var sec = parseInt(tim%60);
				
				if(sec.toString().length == 1){
					sec = `0${sec}`;
				}
				var f_time = `${min}:${sec}`;
				current_time_heading.innerHTML = f_time;
				

				//set total playing time
				var tim = parseInt(vidElement.duration);
				var min = parseInt(tim/60);
				var sec = parseInt(tim%60);
				if(sec.toString().length == 1){
					sec = `0${sec}`;
				}
				f_time = `${min}:${sec}`;
				total_time_heading.innerHTML = f_time;
			}
			
			vidElement.controls = false;
			
			
			
			
			
			
		});


		vidElement.addEventListener('play',(e)=>{
			play_btn.classList.add('hidden');
			pause_btn.classList.remove('hidden');
		});
		vidElement.addEventListener('pause',(e)=>{			
			play_btn.classList.remove('hidden');
			pause_btn.classList.add('hidden');
		});


		loadInitialStream();
		
	});

	

	// promise for adding source buffer to media source
	var setSourceBuffer = async () => {
		sourceBuffer = await new Promise((resolve, reject) => {
			const getSourceBuffer = () => {
				try {
					// var mime = 'video/mp4; codecs="aac,h.264"';
					// var mime = 'video/mp4; codecs="avc1.4d401f, mp4a.40.2"';
					// var mime = 'video/mp4; codecs="avc1.4D4001,mp4a.40.2"';
					var mime = 'video/webm; codecs="vp9,opus"';
					const sourceBuffer = mediaSource.addSourceBuffer(mime);
					// sourceBuffer.mode = 'sequence';
					// log_msg('buffer added');
					resolve(sourceBuffer);
				} catch (e) {
					reject(e);
				}
			};
			if (mediaSource.readyState === 'open') {
				getSourceBuffer();
			} 
			else {
				mediaSource.addEventListener('sourceopen', getSourceBuffer);
			}
		});
	}



	//function for loading first buffer of video
	async function loadInitialStream(){
		if(vidElement.muted){
			mute_btn.classList.add('hidden');
			un_mute_btn.classList.remove('hidden');
		}

		try{
			loader_overlay.classList.remove('hidden');
			var response = await fetch(req_url,{
				headers: {
					'Range': 'bytes='+buffered_bytes+"-"+initial_buffer,
					'vid_title': vid_title
					// 'Range': 'bytes=1048577-2097152'
				}
			});
			vid_blob = await response.blob();
			var vid_buff = await vid_blob.arrayBuffer();
			total_content_length = response.headers.get('Content-Range');
			total_content_length = total_content_length.substr((total_content_length.indexOf('/')+1),total_content_length.length);
		
			sourceBuffer.appendBuffer(vid_buff);
			loader_overlay.classList.add('hidden');

			//updating buffered_bytes
			buffered_bytes = buffered_bytes + initial_buffer;

			//calculate % of buffered part
			var percent = parseFloat((buffered_bytes/total_content_length)*100);
			buffer_track_progress.style.width = percent+"%";
		}
		catch(ex){
			log_msg('initial buffer err: '+ex);
		}	

		
		


		sourceBuffer.addEventListener('updateend', function() {
			// log_msg('update end');
			// log_msg(mediaSource.updating);
			// log_msg(mediaSource.readyState);
			//if (!sourceBuffer.updating && mediaSource.readyState === 'open') {
				// mediaSource.endOfStream();
				// log_msg('update end & end of stram');
				
				if(vidElement.paused){
					// vidElement.playbackRate = 8.0;
					vidElement.play()
					.then(data => {							
						play_btn.classList.add('hidden');
						pause_btn.classList.remove('hidden');
						vid_controls.classList.remove('invisible');
					})
					.catch(ex => {
						play_btn.classList.remove('hidden');
						pause_btn.classList.add('hidden');
						vid_controls.classList.remove('invisible');
					});
				}
			//}
		});	
		
	}

	

	//function for logging messages
	var log_msg = (msg) => {
		console.log(msg);
	}

	//event handler for input range changed
	var handl = function(e){
		//log_msg(e.target);
	}

	//event handler for video play
	var play = function(e){		
		if(e.target.parentElement.id == 'playBtn'||e.target.parentElement.parentElement.id == 'playBtn'){
			if(vidElement.paused){			
				vidElement.play();				
			}
		}		
		else if(e.target.parentElement.id == 'pauseBtn'||e.target.parentElement.parentElement.id == 'pauseBtn'){
			if(!vidElement.paused){			
				vidElement.pause();
			}
		}
	}

	//event handler for video rePlay
	var replay = function(e){
		
		if(e.target.parentElement.id == 'rePlayBtn'||e.target.parentElement.parentElement.id == 'rePlayBtn'){
			if(vidElement.paused){	
				vidElement.currentTime = 0;		
				vidElement.play();
				replay_btn.classList.add('hidden');
				play_btn.classList.add('hidden');
				pause_btn.classList.remove('hidden');
			}
		}
	}
	
	//event handler for show controls
	var showControls = function(e){
		//custom_controls.classList.remove('hidden');
	}

	//event handler for hide controls
	var hideControls = function(e){		
		//custom_controls.classList.add('hidden');
	}

	//event handler for mute video
	var mute = function(e){		
		vidElement.muted = true;
		mute_btn.classList.add('hidden');
		un_mute_btn.classList.remove('hidden');
	}

	//event handler for unmute video
	var unMute = function(e){		
		vidElement.muted = false;
		mute_btn.classList.remove('hidden');
		un_mute_btn.classList.add('hidden');
	}
  
 
  
	return (
		<div>
			<NavbarComponent />

			<br/>

			<div className='mx-2 grid grid-cols-1 gap-0 md:grid-cols-12'>

				<div className='col-span-9 md:mr-2'>
					<div onMouseEnter={showControls} onMouseLeave={hideControls} className="relative w-[100%]">
						<div id="loader_overlay" className="hidden px-1 z-20 absolute top-0 w-[100%] h-[100%] bg-black/[.6]">
							<img id="loader" alt="" src="/6.gif" className='relative top-1/2 left-1/2' />							
						</div>

						{/* div for hiding right click on player */}
						<div className="px-1 z-20 absolute top-0 w-[100%] h-[100%] bg-transparent"></div>

						<div id="custom_controls" className="z-20 absolute bottom-0 w-[100%] h-auto bg-black/[.6]">
							
							<div id="default_track_progress" className='default_track_progress'></div>
							<div id="buffer_track_progress" className='buffer_track_progress'></div>
							<div id="played_track_progress" className='played_track_progress'></div>
							{/* <input className='slider relative bottom-0' id="dur" type="range" min="0" step="0.01" max="100" onChange={handl} /> */}

							
							
							<div id="vid_controls" className="flex invisible relative bottom-0 pt-5">
								
								<button id="rePlayBtn" onClick={replay} className="hidden text-4xl text-white font-bold p-1 rounded-full">
									<MdReplayCircleFilled/>
								</button>

								<button id="playBtn" onClick={play} className="text-4xl text-white font-bold p-1 rounded-full">
									<MdPlayCircle/>
								</button>
								
								<button id="pauseBtn" onClick={play} className="text-4xl text-white font-bold p-1 rounded-full">
									<MdPauseCircle />
								</button>

								<button id="muteBtn" onClick={mute} className="text-4xl text-white font-bold p-1 rounded-full">
									<MdVolumeOff />
								</button>

								<button id="unMuteBtn" onClick={unMute} className="text-4xl text-white font-bold p-1 rounded-full">
									<MdVolumeUp />
								</button>
								
								<h5 id="current_time_heading" className='text-white text-xl mt-1 ml-3'>0:00</h5>
								<h5 id="current_time_heading" className='text-white text-xl mt-1 ml-[4px]'>/</h5>							
								<h5 id="total_time_heading" className='text-white text-xl mt-1 ml-[4px]'>0:00</h5>
							</div>
						</div>
						
						<video className='bg-black' autoPlay={false} id='video_cont' controls={true} muted={true} poster="/poster.png">
							{/* <source src='/sample-mp4-file.mp4' type='video/mp4'/> */}
						</video> 
						
					</div>
				</div>

				<div className='col-span-3 w-[100%] mt-5 md:mt-0'>
					<SideVideoComponent vid_to_leave={id} />
				</div>

			</div>
			
		
		</div>
	);
  
}