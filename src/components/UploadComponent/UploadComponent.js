import './UploadComponent.css';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { upload_route,get_content_signature } from '../../URLS';

export default function UploadComponent(props){

    const [upload_progress,set_upload_progess] = useState(0);
    const [errors,set_errors] = useState([]);

    useEffect(() => {
    });

    async function begin_upload(evt){

        try{
            evt.target.disabled = true;

            const signature_response = await axios.post(get_content_signature,{
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            const config = signature_response.data;            


            const CHUNK_SIZE = 6 * 1024 * 1024;
            const totalBytes = evt.target.files[0].size;
            

            const uniqueUploadId = `upload_${Date.now()}_${Math.random().toString(36).substring(2,9)}`;

            let start = 0;

            while(start < totalBytes){
                const end = Math.min(start + CHUNK_SIZE, totalBytes);
                const chunk = evt.target.files[0].slice(start,end);

                const fd = new FormData();
                fd.append("api_key", config.api_key);
                fd.append("timestamp", config.timestamp);
                fd.append("signature", config.signature);

                Object.keys(config.params).forEach(key => {
                    console.log(`key: ${key} => value: ${config.params[key]}`);
                    fd.append(key,config.params[key]);
                });

                fd.append("file", chunk);
                

                const targetUrl = `https://api.cloudinary.com/v1_1/nz9dyumv/auto/upload`;
                const contentRange = `bytes ${start}-${end-1}/${totalBytes}`;

                const cloudinaryAxios = axios.create({});
                await cloudinaryAxios.post(targetUrl,fd,{
                    headers: {
                        'X-Unique-Upload-Id': uniqueUploadId,
                        'Content-Range': contentRange,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                start = end;

                const curPer = Math.round((start/totalBytes) * 100);
                set_upload_progess(curPer);
            }            
        }
        catch(e){
            evt.target.disabled = false;
            // set_errors((prev) => [...prev,e])
            console.error(e);            
        }
    }

    async function begin_upload_old(evt){
        
        const fd = new FormData();
        fd.append("actual_content", evt.target.files[0]);

        try{
            evt.target.disabled = true;
            const response = await axios.post(upload_route,fd,{
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    if(progressEvent.total){
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        set_upload_progess(percentCompleted);
                    }
                }
            });
            
            if(response.data.status){
                props.onClose();
            }
        }
        catch(e){
            evt.target.disabled = false;
            set_errors((prev) => [...prev,e])
            console.error(e);            
        }
    }

    return (
        <div id="upload_modal" style={{"zIndex":"100"}} className={`${props.view} flex inset-0 bg-black/50 backdrop-blur-md transform transition-all duration-300 scale-100 opacity-100 overflow-y-scroll fixed top-0 px-3 items-center justify-center h-screen w-screen sm:px-[15%] md:px-[25%] lg:px-[30%]`}>
            <div className="relative z-50 w-full max-h-full">
                <div className="relative w-full">
                    {/* <!-- Modal content --> */}
                    <div className="search_form_container">
                        <button onClick={props.onClose} type="button" className="close_modal_btn" data-modal-hide="authentication-modal">
                            <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                            <span className="sr-only">Close modal</span>
                        </button>
                        <div className="px-6 py-6 lg:px-8">
                            <h3 className='modal_title'>Upload</h3>
                            <form className='mt-5'>
                                <input onChange={begin_upload} type="file" className='border-2 border-white'/>
                                <div className='relative w-full mt-1 h-auto'>
                                    <div className='bg-white w-full rounded-sm h-6'></div>
                                    <div className='bg-slate-500 rounded-sm absolute top-0 left-0 h-6' style={{width: `${upload_progress}%`}}>
                                        <div className='flex align-bottom items-center justify-center'>
                                            <span className='p-0 m-0 text-center' style={{fontSize: '0.8em'}}>{(upload_progress > 0)?upload_progress+'%':null}</span>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    {
                                        (errors.length > 0)?
                                            errors.map((err,index) => (
                                                <div key={index} className='p-1 bg-red-500'>
                                                    <span className='text-white'>{err}</span>
                                                </div>
                                            ))
                                        :
                                        null
                                    }
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div> 
    )
}