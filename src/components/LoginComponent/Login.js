import './Login.css';
import { useNavigate,Link } from 'react-router-dom';
import { login_api_route,logout_api_route, main_route,check_username_api_route,register_api_route } from '../../URLS';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { app_title } from '../../extra';
import { useEffect, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

const Login = () => {
    let navigate = useNavigate();
    const[errors,set_errors] = useState([]);
    const[reg_api_msg,set_reg_api_msg] = useState([]);

    useEffect(() => {
        document.title = `${app_title} - Sign in`;
    });

    function logout_request(){
        fetch(logout_api_route,{
          method: 'POST',
          headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
          }
        })
        .then(r => r.json())
        .then(response => {
            console.log(response);
            if(response.status){
              window.location.reload();
                // window.location.reload();
                // set_auth_status("success");
                // set_user(response.user);
            }
            else{
            //   set_auth_status("error");
            }
        })
        .catch(err => {
            console.error(err);
        });
    }

    function handleLogout(evt){
        evt.preventDefault();
        fetch(logout_api_route,{
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                // 'token': undefined
            }
        })
        .then(r => r.json())
        .then(response => {
            console.log(response);
        })
        .catch(err => {
            console.error(err);
        });
    }
    
    async function handleSubmit(evt){
        evt.preventDefault();        
        
        let username = (evt.target[0].value);
        let password = (evt.target[1].value);
        document.getElementById("login_btn").classList.add('hidden');
        document.getElementById("loader").classList.remove('hidden');
        try{
            var result = await fetch(`${login_api_route}`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: `username=${username}&password=${password}`
            });
            let json_result = await result.json();
            
            
            document.getElementById("login_btn").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');
            if(json_result.status){
                document.querySelector('#success_alert').innerHTML = json_result.msg;
                document.querySelector('#success_alert').classList.remove('hidden');
                document.querySelector('#error_alert').classList.add('hidden');

                // navigate(main_route); 
                window.location.href = main_route;
            }
            else{
                let err = [];
                if(typeof(json_result.msg) === "object"){
                    for(let i=0;i<(json_result.msg.length);i++){
                        err.push(json_result.msg[i]);
                    }
                    set_errors(err);
                }
                else if(typeof(json_result.msg) === "string"){
                    err.push(json_result.msg);
                    set_errors(err);
                }
                
                document.querySelector('#error_alert').classList.remove('hidden');
                document.querySelector('#success_alert').classList.add('hidden');
                setTimeout(()=>{
                    document.querySelector('#error_alert').classList.add('hidden');
                },3000);
            }    
        }
        catch(err){
            document.getElementById("login_btn").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');
            
            document.querySelector('#error_alert').innerHTML = err;
            document.querySelector('#error_alert').classList.remove('hidden');
            document.querySelector('#success_alert').classList.add('hidden');
            setTimeout(()=>{
                document.querySelector('#error_alert').classList.add('hidden');
            },3000);
        }
    }

    async function checkUsernameAvail(evt){
        evt.preventDefault();        
        
        let username = document.querySelector("#username").value;
        username = username.trim();
        if(username.length === 0){
            let msg = [];
            msg.push("Enter username properly");
            set_reg_api_msg(msg);
            document.querySelector('#reg_error_alert').classList.remove('hidden');
            document.querySelector('#reg_success_alert').classList.add('hidden');
            setTimeout(()=>{
                document.querySelector('#reg_error_alert').classList.add('hidden');
            },3000);
            return;
        }

        document.getElementById("check_username_a").classList.add('hidden');
        document.getElementById("loader").classList.remove('hidden');
        try{
            var result = await fetch(`${check_username_api_route}`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: `username=${username}`
            });
            let json_result = await result.json();
            
            
            document.getElementById("check_username_a").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');

            
            let msg = [];
            msg.push(json_result.msg);
            set_reg_api_msg(msg);

            if(json_result.status){
                document.querySelector('#reg_btn').disabled = false;
                document.querySelector('#reg_success_alert').classList.remove('hidden');
                document.querySelector('#reg_error_alert').classList.add('hidden');
                setTimeout(()=>{
                    document.querySelector('#reg_success_alert').classList.add('hidden');
                },6000);
            }
            else{
                document.querySelector('#reg_btn').disabled = true;
                document.querySelector('#reg_error_alert').classList.remove('hidden');
                document.querySelector('#reg_success_alert').classList.add('hidden');
                setTimeout(()=>{
                    document.querySelector('#reg_error_alert').classList.add('hidden');
                },6000);
            }
        }
        catch(err){
            let msg = ['Server error. Try again later!'];
            set_reg_api_msg(msg);
            document.getElementById("check_username_a").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');

            document.querySelector('#reg_error_alert').classList.remove('hidden');
            document.querySelector('#reg_success_alert').classList.add('hidden');
            setTimeout(() => {
                document.querySelector('#reg_error_alert').classList.add('hidden');
            },6000);
            document.querySelector('#reg_btn').disabled = true;
        }
    }

    async function register(evt){
        evt.preventDefault();        
        
        let f_name = (evt.target[0].value);
        let l_name = (evt.target[1].value);
        let username = (evt.target[2].value);
        let email = (evt.target[3].value);
        let password = (evt.target[4].value);
        
        document.getElementById("loader").classList.remove('hidden');
        document.querySelector('#reg_btn').disabled = true;
        
        try{
            var result = await fetch(`${register_api_route}`,{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: `username=${username}&firstname=${f_name}&lastname=${l_name}&email=${email}&password=${password}`
            });
            let json_result = await result.json();
            
            
            document.getElementById("loader").classList.add('hidden');
            document.querySelector('#reg_btn').disabled = false;

            
            let msg = [];
            msg.push(json_result.msg);
            set_reg_api_msg(msg);

            if(json_result.status){
                let err = [];
                err.push(json_result.msg);
                set_reg_api_msg(err);
                document.querySelector('#reg_btn').disabled = false;
                document.querySelector('#reg_success_alert').classList.remove('hidden');
                document.querySelector('#reg_error_alert').classList.add('hidden');
                setTimeout(()=>{
                    document.querySelector('#reg_success_alert').classList.add('hidden');
                    window.location.href='/app';
                },3000);
            }
            else{
                let err = [];
                if(typeof(json_result.msg) === "object"){
                    for(let i=0;i<(json_result.msg.length);i++){
                        err.push(json_result.msg[i]);
                    }
                    set_reg_api_msg(err);
                }
                else if(typeof(json_result.msg) === "string"){
                    err.push(json_result.msg);
                    set_reg_api_msg(err);
                }
                document.querySelector('#reg_error_alert').classList.remove('hidden');
                document.querySelector('#reg_success_alert').classList.add('hidden');
                setTimeout(()=>{
                    document.querySelector('#reg_error_alert').classList.add('hidden');
                },3000);
            }
        }
        catch(err){
            document.getElementById("check_username_a").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');
        }
    }
    
    return(
        <div>
            
            <NavbarComponent/>
            <div className='flex flex-wrap justify-center h-screen'>
                
                <div className="form_container">
                    <h3 className="modal_title">{(window.location.pathname.includes("/app/sign-in"))?`${app_title} - Sign In`:`${app_title} - Sign Up`}</h3>
                    {
                    (window.location.pathname.includes("/app/sign-in"))?
                        <form id="login" className="my-5" action="#" onSubmit={handleSubmit}>

                            <div id="success_alert" className='hidden w-full bg-[#2fc98e] p-3 rounded-md text-lg text-white'>success</div>
                            <div id="error_alert" className='hidden w-full bg-[#c9622f] p-3 rounded-md text-lg text-white'>
                                
                                {errors.map((obj,i)=>{
                                    return (
                                        <ul className='p-0 m-0'>
                                            <li>{obj}</li>
                                        </ul>
                                    )
                                })}
                                
                            </div>
                            
                            <div>
                                <label className="">Username or Email</label>
                                <input type="text" name="phrase" id="phrase" className="" placeholder="username or email" required />
                            </div>

                            <div className='mt-4'> 
                                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                <input type="password" placeholder="password" required />
                            </div>
                            
                            <div className='flex flex-wrap justify-between'>
                                <button id="login_btn" type="submit" className="submit_btn">Sign in</button>
                                <Link to={"/app/sign-up"}><button type="submit" className="btn">Sign up</button></Link>
                            </div>
                            <img id="loader" src='/app/images/loader.gif' className='hidden w-10 mt-5'/>
                        </form>
                    :
                        <form id="register" className="my-5" action="#" onSubmit={register}>

                            <div id="reg_success_alert" className='hidden w-full bg-[#2fc98e] p-3 rounded-md text-lg text-white'>
                                {reg_api_msg.map((obj,i)=>{
                                    return (
                                        <ul className='p-0 m-0'>
                                            <li>{obj}</li>
                                        </ul>
                                    )
                                })}
                            </div>
                            <div id="reg_error_alert" className='hidden w-full bg-[#c9622f] p-3 rounded-md text-lg text-white'>
                                {reg_api_msg.map((obj,i)=>{
                                    return (
                                        <ul className='p-0 m-0'>
                                            <li>{obj}</li>
                                        </ul>
                                    )
                                })}
                            </div>
                            
                            <div className='form_group'>
                                <div>
                                    <label className="">First name</label>
                                    <input type="text" name="first_name" id="phrase" className="" placeholder="First name" required />
                                </div>
                                <div>
                                    <label className="">Last name</label>
                                    <input type="text" name="last_name" id="phrase" className="" placeholder="Last name" required />
                                </div>
                            </div>
                            
                            <div style={{"marginTop":"20px"}}>
                                <label className="">Username</label>
                                <input type="text" name="username" id="username" className="" placeholder="username" required />
                                <div className='flex justify-between'>
                                    <div>
                                        <a onClick={checkUsernameAvail} id={`check_username_a`} href='javascript:void(0)' aria-disabled style={{"color":"var(--input_text_color)"}}>Check availability</a>
                                    </div>
                                    
                                </div>
                            </div>
                            
                            
                            <div className='form_group' style={{"marginTop":"20px"}}>
                                <div>
                                    <label className="">Email</label>
                                    <input type="email" name="email" id="phrase" className="" placeholder="Email" required />
                                </div>

                                <div> 
                                    <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                    <input type="password" name="password" placeholder="Password" required />
                                </div>
                            </div>

                            <div style={{"marginTop":"20px"}}>
                                <p>{process.env.REACT_APP_SITE_KEY}</p>
                            </div>
                            
                            <div className='flex flex-wrap justify-between'>
                                <button id="reg_btn" type="submit" className="submit_btn" disabled>Sign up</button>
                                <Link to={"/app/sign-in"}><button type="submit" className="btn">Sign in</button></Link>
                            </div>
                            <img id="loader" src='/app/images/loader.gif' className='hidden w-10 mt-5'/>
                        </form>
                    }
                </div>
                        
            </div>
        </div>
    );
}
export default Login;