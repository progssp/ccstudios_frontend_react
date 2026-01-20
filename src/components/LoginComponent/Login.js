import './Login.css';
import { useNavigate,Link } from 'react-router-dom';
import { login_api_route,logout_api_route, main_route } from '../../URLS';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { app_title } from '../../extra';
import { useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';

const Login = () => {
    let navigate = useNavigate();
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
        console.log(evt.target.id);
        
        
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
                body: `email=${username}&password=${password}`
            });
            let json_result = await result.json();
            
            document.getElementById("login_btn").classList.remove('hidden');
            document.getElementById("loader").classList.add('hidden');
            if(json_result.status){
                document.querySelector('#success_alert').innerHTML = json_result.msg;
                document.querySelector('#success_alert').classList.remove('hidden');
                document.querySelector('#error_alert').classList.add('hidden');

                navigate(main_route); 
            }
            else{
                document.querySelector('#error_alert').innerHTML = json_result.msg;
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
                            <div id="error_alert" className='hidden w-full bg-[#c9622f] p-3 rounded-md text-lg text-white'>error</div>
                            
                            <div>
                                <label className="">Username or Email</label>
                                <input type="text" name="phrase" id="phrase" className="" placeholder="username or email" required />
                            </div>

                            <div className='mt-4'> 
                                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                                <input type="password"  placeholder="password" required />
                            </div>
                            
                            <div className='flex flex-wrap justify-between'>
                                <button id="login_btn" type="submit" className="submit_btn">Sign in</button>
                                <Link to={"/app/sign-up"}><button type="submit" className="btn">Sign up</button></Link>
                            </div>
                            <img id="loader" src='/app/6.gif' className='hidden w-10 mt-5'/>
                        </form>
                    :
                        <form id="register" className="my-5" action="#" onSubmit={handleSubmit}>

                            <div id="reg_success_alert" className='hidden w-full bg-[#2fc98e] p-3 rounded-md text-lg text-white'>success</div>
                            <div id="reg_error_alert" className='hidden w-full bg-[#c9622f] p-3 rounded-md text-lg text-white'>error</div>
                            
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
                                <input type="text" name="username" id="phrase" className="" placeholder="username" required />
                                <span style={{"color":"var(--input_text_color)","textDecoration":"underline","cursor":"pointer"}}>Check availability</span>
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
                                <button id="login_btn" type="submit" className="submit_btn">Sign up</button>
                                <Link to={"/app/sign-in"}><button type="submit" className="btn">Sign in</button></Link>
                            </div>
                            <img id="loader" src='/app/6.gif' className='hidden w-10 mt-5'/>
                        </form>
                    }
                </div>
                        
            </div>
        </div>
    );
}
export default Login;