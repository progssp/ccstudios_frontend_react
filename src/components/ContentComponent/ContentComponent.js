import './ContentComponent.css';
import {useNavigate} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { usePusherSocket } from '../../contexts/SocketContext';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { get_user_content,upload_route,get_content_signature,edit_content_route,delete_content_route } from '../../URLS';
import axios from 'axios';


const ContentComponent = () => {
    const {auth_status,user,pusher,pusherStatus} = usePusherSocket();
    const [user_content, set_user_content] = useState(
        []
    );
    const [loading_status, set_loading_status] = useState(false);
    const [edit_content_modal_view, set_edit_content_modal_view] = useState('hidden');
    const [edit_content_modal_data, set_edit_content_modal_data] = useState({});
    const [edit_content_modal_errors, set_edit_content_modal_errors] = useState({});
    const [edit_content_modal_msg, set_edit_content_modal_msg] = useState("");
    const [edit_content_modal_thumbnail, set_edit_content_modal_thumbnail] = useState();
    const [edit_content_modal_thumbnail_for_upload, set_edit_content_modal_thumbnail_for_upload] = useState();
    const [edit_content_modal_loading_status, set_edit_content_modal_loading_status] = useState(false);

    const [delete_content_modal_view, set_delete_content_modal_view] = useState('hidden');
    const [delete_content_modal_data, set_delete_content_modal_data] = useState({});
    const [delete_content_modal_errors, set_delete_content_modal_errors] = useState({});
    const [delete_content_modal_msg, set_delete_content_modal_msg] = useState("");
    const [delete_content_modal_loading_status, set_delete_content_modal_loading_status] = useState(false);

    let nav = useNavigate(); 
     
  
    useEffect(() => {        
        get_user_uploaded_content();        
    },[]);

    async function get_user_uploaded_content(){
        try{
            set_loading_status(true);
            const response = await fetch(get_user_content, {
                method: 'POST',
            });
            const result = await response.json();
            if(result.status){
                set_user_content((prev) => [...prev, ...result.content]);
            }            
            set_loading_status(false);
        }
        catch(err){
            console.log(err);         
            set_loading_status(false);
        }
    }

    function edit_content_modal_onClose(){
        set_edit_content_modal_data({});
        set_edit_content_modal_view('hidden');
        set_edit_content_modal_errors([]);
    }

    function show_edit_content_modal(index){
        // console.log(index);
        // console.log(user_content[index]);
        set_edit_content_modal_data(user_content[index]);
        set_edit_content_modal_view('flex');
        set_edit_content_modal_errors([]);
    }

    function display_thumbnail(evt){
        const file = evt.target.files?.[0];
        console.log(file);
        set_edit_content_modal_thumbnail_for_upload(file);
        set_edit_content_modal_thumbnail(URL.createObjectURL(file));
    }

    async function begin_thumnail_upload(thumbnail_target){
        console.log(thumbnail_target);
        

        try{
            set_edit_content_modal_msg("Initiating thumbnail upload");
            set_edit_content_modal_loading_status(true);

            const signature_response = await axios.post(`${get_content_signature}?type=image`,{
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            const config = signature_response.data;            
            
            const fd = new FormData();
            fd.append("api_key", config.api_key);
            fd.append("timestamp", config.timestamp);
            fd.append("signature", config.signature);

            Object.keys(config.params).forEach(key => {
                // console.log(`key: ${key} => value: ${config.params[key]}`);
                fd.append(key,config.params[key]);
            });

            fd.append("file", edit_content_modal_thumbnail_for_upload);
            
            set_edit_content_modal_msg("Uploading thumbnail...");

            const targetUrl = `https://api.cloudinary.com/v1_1/nz9dyumv/auto/upload`;

            const cloudinaryAxios = axios.create({});
            const response = await cloudinaryAxios.post(targetUrl,fd,{
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            
            set_edit_content_modal_msg("Thumbnail uploaded");
            
            return response.data.secure_url;
        }
        catch(e){
            set_edit_content_modal_msg("");
            set_edit_content_modal_loading_status(false);
            const err = e.response?.data?.error?.message || e.message || 'Cloudinary upload failed';
            const ar = [err];
            let err_obj = {thumbnail: ar};
            return err_obj;
        }
    }

    async function handleSubmit(fd){
        set_edit_content_modal_msg("Saving data...");
        set_edit_content_modal_loading_status(true);
        
        try{
            var result = await fetch(edit_content_route,{
                method: 'POST',
                body: fd,
                
            });
            let json_result = await result.json();
            
            if(json_result.status){
                set_edit_content_modal_errors({});
                set_edit_content_modal_msg(json_result.msg);
                setTimeout(()=>{
                    set_edit_content_modal_msg("");
                },6000);                             
            }
            else{
                set_edit_content_modal_errors(json_result.errors);
                setTimeout(()=>{
                    set_edit_content_modal_errors({});
                },6000);
            } 
            set_edit_content_modal_loading_status(false);   
        }
        catch(err){
            set_edit_content_modal_errors({}); 
            set_edit_content_modal_loading_status(false);  
            set_edit_content_modal_msg("Server error. Try again later.");
            setTimeout(()=>{
                set_edit_content_modal_msg("");
            },6000);              
        }
    }

    function edit_content(evt){
        evt.preventDefault();  
        
        if(edit_content_modal_thumbnail_for_upload){
            
            begin_thumnail_upload()
            .then((url) => {                
                const fd = new FormData();
            
                fd.append("video_id", edit_content_modal_data.id);
                fd.append("thumbnail", url);
                fd.append("video_name", evt.target[1].value);
                fd.append("video_desc", evt.target[2].value);
                
            
                handleSubmit(fd)
                .then((response) => {
                    
                })
                .catch((err) => {
                                
                });
            })
            .catch((err) => {
                set_edit_content_modal_errors(err);
            });        
        }
        else{
            const fd = new FormData();
            
            fd.append("video_id", edit_content_modal_data.id);
            fd.append("video_name", evt.target[1].value);
            fd.append("video_desc", evt.target[2].value);
            
        
            handleSubmit(fd)
            .then((response) => {
                
            })
            .catch((err) => {
                           
            });            
        }
    }

    function delete_content_modal_onClose(){
        set_delete_content_modal_data({});
        set_delete_content_modal_view('hidden');
        set_delete_content_modal_errors([]);
    }

    function show_delete_content_modal(index){
        // console.log(index);
        // console.log(user_content[index]);
        set_delete_content_modal_data(user_content[index]);
        set_delete_content_modal_view('flex');
        set_delete_content_modal_errors([]);
    }

    async function delete_content(evt){
       
        set_delete_content_modal_msg("Deleting data...");
        set_delete_content_modal_loading_status(true);
        
        try{
            const fd = new FormData();
            fd.append("video_id", delete_content_modal_data.id);

            var result = await fetch(delete_content_route,{
                method: 'POST',
                body: fd,
                
            });
            let json_result = await result.json();
            
            if(json_result.status){
                set_delete_content_modal_errors({});
                set_delete_content_modal_msg(json_result.msg);
                setTimeout(()=>{
                    set_delete_content_modal_msg("");
                },6000); 
                delete_content_modal_onClose();
                set_user_content([]);
                get_user_uploaded_content();                            
            }
            else{
                set_delete_content_modal_msg();
                set_delete_content_modal_errors(json_result);
                setTimeout(()=>{
                    set_delete_content_modal_errors({});
                },6000);
            } 
            set_delete_content_modal_loading_status(false);   
        }
        catch(err){
            set_delete_content_modal_errors({status:false,msg:"Server error. Try again later."}); 
            set_delete_content_modal_loading_status(false);  
            set_delete_content_modal_msg();
            setTimeout(()=>{
                set_delete_content_modal_errors({});
            },6000);              
        }
    
    }


  
    return (
        <div>

            <NavbarComponent />

            <div className='w-full overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-200 shadow-lg mt-10'>
            
                <table className='w-full border-collapse text-left text-sm'>
                    <thead className='border-zinc-800 bg-zinc-900/70 text-xs uppercase tracking-wider text-zinc-400'>
                        <tr>
                            <th className='text-center'>#</th>
                            <th className='text-center'>Thumbnail</th>
                            <th className='text-center'>Name</th>
                            <th className='text-center'>Meta desc</th>
                            <th className='text-center'>Current Status</th>
                            <th className='text-center'>Actions</th>
                        </tr>
                    </thead>                

                    <tbody className='bg-gray-900'>
                    {
                        (loading_status)?
                            (<tr><td colSpan={`6`} className='items-center text-center'><img id="loader" alt="Loading" src="/app/images/loader.gif" className='self-center w-[50px] h-[50px]' /></td></tr>)
                        :
                            (user_content.length === 0)?
                                (<tr><td colSpan={`6`}>No data</td></tr>)
                            :
                                user_content.map((content,index) => (
                                    <tr className='border-zinc-200 p-1 transition-colors hover:bg-gray-800/60' key={index}>
                                        <td className='text-center'>{parseInt(index)+1}</td>
                                        <td className='text-center p-2'><img loading='lazy' className="w-32 mx-auto object-cover" src={(content.thumbnail == null)?"https://res.cloudinary.com/nz9dyumv/image/upload/v1792133159/samples/food/dessert.jpg":content.thumbnail} alt="Sunset in the mountains" /></td>
                                        <td className='text-center'>{content.video_name}</td>
                                        <td className='text-center'>{(content.video_meta_details === null)?'No description yet.':content.video_meta_details.video_desc}</td>
                                        <td className='text-center'>{content.video_status}</td>
                                        <td className='text-center'>
                                            <div className='flex flex-row items-center justify-center'>
                                                <button onClick={() => show_edit_content_modal(index)} className='bg-normal_btn_bgcolor text-normal_btn_text_color p-2 mx-2'>Edit</button>
                                                <button onClick={() => show_delete_content_modal(index)} className='bg-normal_btn_bgcolor text-red-600 p-2 mx-2'>Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                    }
                    </tbody>
                </table>

            </div>



            <div id="edit_content_modal" style={{"zIndex":"100"}} className={`${edit_content_modal_view} inset-0 bg-black/50 backdrop-blur-md transform transition-all duration-300 scale-100 opacity-100 overflow-y-scroll fixed top-0 px-3 items-center justify-center h-screen w-screen sm:px-[15%] md:px-[25%] lg:px-[30%]`}>
                <div className="relative z-50 w-full max-h-full">
                    <div className="relative w-full">
                        {/* <!-- Modal content --> */}
                        <div className="search_form_container">
                            <button onClick={edit_content_modal_onClose} type="button" className="close_modal_btn" data-modal-hide="authentication-modal">
                                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                            <div className="px-6 py-6 lg:px-8">
                                <h3 className='modal_title'>Edit Content</h3>
                                <form className='mt-5' onSubmit={edit_content}>
                                    <div className='flex flex-col'>
                                        <div className='my-1'>
                                            <label className='text-text-color'>Thumbnail</label>
                                            <input type="file" onChange={display_thumbnail} />
                                            <span>{Object.hasOwn(edit_content_modal_errors,"thumbnail")?`got ${edit_content_modal_errors.thumbnail.length}`:`not got`}</span>
                                            <img className="w-64" src={edit_content_modal_thumbnail} />
                                            <div>
                                                {
                                                    (Object.keys(edit_content_modal_errors).length > 0)?
                                                        (Object.hasOwn(edit_content_modal_errors,"thumbnail"))?
                                                            edit_content_modal_errors.thumbnail.map((err,index) => (
                                                                <div key={index} className='p-1 bg-red-500'>
                                                                    <span className='text-white'>{err}</span>
                                                                </div>
                                                            ))
                                                        :
                                                            null
                                                    :
                                                        null
                                                }   
                                            </div>
                                        </div>
                                        <div className='my-1'>
                                            <label className='text-text-color'>Video name</label>
                                            <input type='text' defaultValue={(Object.entries(edit_content_modal_data).length === 0)?'':edit_content_modal_data.video_name} />
                                            <div>
                                                {
                                                    (Object.keys(edit_content_modal_errors).length > 0)?
                                                        (Object.hasOwn(edit_content_modal_errors,"video_name"))?
                                                            edit_content_modal_errors.video_name.map((err,index) => (
                                                                <div key={index} className='p-1 bg-red-500'>
                                                                    <span id={index} className='text-white'>{err}</span>
                                                                </div>
                                                            ))
                                                        :
                                                            null
                                                    :
                                                        null
                                                }   
                                            </div>
                                        </div>
                                        <div className='my-1'>
                                            <label className='text-text-color'>Video description</label>
                                            {
                                                ((Object.entries(edit_content_modal_data).length !== 0)&&(Object.hasOwn(edit_content_modal_data,"video_meta_details")))?
                                                    ((edit_content_modal_data.video_meta_details !== null)&&(Object.hasOwn(edit_content_modal_data.video_meta_details,"video_desc")))?
                                                        (<input type='text' defaultValue={edit_content_modal_data.video_meta_details.video_desc} />)
                                                    :
                                                        (<input type="text" defaultValue='' />)
                                                :
                                                    (<input type="text" defaultValue='' />)
                                            } 
                                            <div>
                                                {
                                                    (Object.keys(edit_content_modal_errors).length > 0)?
                                                        (Object.hasOwn(edit_content_modal_errors,"video_desc"))?
                                                            edit_content_modal_errors.video_desc.map((err,index) => (
                                                                <div key={index} className='p-1 bg-red-500'>
                                                                    <span className='text-white'>{err}</span>
                                                                </div>
                                                            ))
                                                        :
                                                            null
                                                    :
                                                        null
                                                }   
                                            </div>
                                                                                       
                                        </div>
                                        <div className='my-1 flex flex-row items-center align-middle'>
                                            <button type='submit' className={`mr-2 p-2 bg-normal_btn_bgcolor text-normal_btn_text_color`}>Save</button>
                                            <img className={`${edit_content_modal_loading_status?'block':'hidden'} w-8`} src="/app/images/loader.gif" />
                                            <span className='ml-1'>{edit_content_modal_msg}</span>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div> 

            <div id="delete_content_modal" style={{"zIndex":"100"}} className={`${delete_content_modal_view} inset-0 bg-black/50 backdrop-blur-md transform transition-all duration-300 scale-100 opacity-100 overflow-y-scroll fixed top-0 px-3 items-center justify-center h-screen w-screen sm:px-[15%] md:px-[25%] lg:px-[30%]`}>
                <div className="relative z-50 w-full max-h-full">
                    <div className="relative w-full">
                        {/* <!-- Modal content --> */}
                        <div className="search_form_container">
                            <button onClick={delete_content_modal_onClose} type="button" className="close_modal_btn" data-modal-hide="authentication-modal">
                                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                            <div className="px-6 py-6 lg:px-8">
                                <h3 className='modal_title'>Delete Content</h3>
                                <div className='flex flex-col justify-start align-middle my-3'>
                                    <span className='text-x; text-red-500'>Are you sure want to delete this content?</span>
                                    <div className='flex flex-row mt-3'>
                                        <button onClick={delete_content} className='bg-normal_btn_bgcolor text-normal_btn_text_color p-2 mx-2'>Yes</button>
                                        <button onClick={delete_content_modal_onClose} className='bg-normal_btn_bgcolor text-red-600 p-2 mx-2'>No</button>
                                    
                                        <img className={`${delete_content_modal_loading_status?'block':'hidden'} w-8`} src="/app/images/loader.gif" />
                                        <span className='ml-1'>{delete_content_modal_msg}</span>
                                        <span className='ml-1 text-red-400'>{(Object.hasOwn(delete_content_modal_errors,"msg"))?delete_content_modal_errors.msg:''}</span>
                                    </div>
                                    
                                </div>
                                
                            </div>
                        </div>
                    </div>
                </div>
            </div> 
            
        </div>
    );

};

export default ContentComponent;