import './NavbarComponent.css';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import { useEffect,useState } from 'react';
import { check_auth_api_route,logout_api_route } from '../../URLS';
import { MdDarkMode, MdLightMode, MdMenu, MdSearch } from 'react-icons/md';
import { FaEllipsisV, FaSearch } from 'react-icons/fa';
import DownnavbarComponent from '../DownnavbarComponent/DownnavbarComponent';
import { app_title, filter_input, getDarkMode } from '../../extra';
import logo from "../../logo.svg";
import { connectToSocket,getCurrentUser } from '../../extra';

const NavbarComponent = () => {  

    let nav = useNavigate(); 
    const [param] = useSearchParams("");
    let activeSearch = param.get("query"); 
  

    const [auth_status,set_auth_status] = useState(null);
    const [user,set_user] = useState({});
  
    useEffect(() => {
        // console.log(window.location.pathname);
        check_auth();
    },[]);


    function check_auth(){
        fetch(check_auth_api_route,{
        method: 'POST',
        })
        .then(r => r.json())
        .then(async (response) => {
            console.log(response);
            if(response.status){
                // window.location.reload();
                set_auth_status("success");
                set_user(response.user);
                window.localStorage.setItem("user",JSON.stringify(response.user));
            }
            else{
            set_auth_status("error");
            }
        })
        .catch(err => {
            console.error(err);
        });
    }

    function logout_request(){
        fetch(logout_api_route,{
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        })
        .then(r => r.json())
        .then(response => {
            // console.log(response);
            if(response.status){
            window.location.reload();
            window.localStorage.removeItem("user");
            }
            else{
            set_auth_status("error");
            }
        })
        .catch(err => {
            console.error(err);
        });
    }

    function logout(){
        logout_request();
    }

    function show_menu(evt){
        document.getElementById("navbar").classList.add("inline-block");
        document.getElementById("navbar").classList.remove("hidden");
        document.getElementById("show_men_btn").classList.add("hidden");
        document.getElementById("show_men_btn").classList.remove("inline-block");
        document.getElementById("hide_men_btn").classList.add("inline-block");
        document.getElementById("hide_men_btn").classList.remove("hidden");
    }
    
    function hide_menu(evt){
        document.getElementById("navbar").classList.remove("inline-block");
        document.getElementById("navbar").classList.add("hidden");
        document.getElementById("show_men_btn").classList.remove("hidden");
        document.getElementById("show_men_btn").classList.add("inline-block");
        document.getElementById("hide_men_btn").classList.remove("inline-block");
        document.getElementById("hide_men_btn").classList.add("hidden");
    }

    function show_login_panel(evt){
        document.getElementById("login_modal").classList.add("visible");
        document.getElementById("login_modal").classList.remove("invisible");
    }

    function closeModal(evt){
        if(document.getElementById('search_modal').classList.contains("flex")){
        document.getElementById('search_modal').classList.add('hidden');
        document.getElementById('search_modal').classList.remove('flex');
        }
        else if(document.getElementById('settings_modal').classList.contains("flex")){
        document.getElementById('settings_modal').classList.add('hidden');
        document.getElementById('settings_modal').classList.remove('flex');
        }
    }
    function showSearchModal(evt){
        document.getElementById('search_modal').classList.add('flex');
        document.getElementById('search_modal').classList.remove('hidden');
    }
    
    function handleSubmit(evt){
        evt.preventDefault();
        let query = (evt.target[0].value);
        query = filter_input(query);
        if(query.length > 0){
            nav("/app/search?query="+query);
        }
    }

    function showMoreSubmen(){
        let settings_modal = document.getElementById("settings_modal");
        if(settings_modal.classList.contains("hidden")){
            settings_modal.classList.add('flex');
            settings_modal.classList.remove('hidden');
        }
        else{
            settings_modal.classList.add('hidden');
            settings_modal.classList.remove('flex');
        }
    }
    function get_dark_mode_value(evt){
        let theme = (evt.target.selectedOptions[0].value);
        if(theme === "dark"){
            document.documentElement.className = "dark";
            window.localStorage.setItem("darkmode","dark");
            document.body.style.backgroundColor = "rgb(54,54,54)";
        }
        else if(theme === "light"){
            document.documentElement.className = "light";
            window.localStorage.setItem("darkmode","light");
            document.body.style.backgroundColor = "white";
        }
        else{
            window.localStorage.removeItem("darkmode");
            window.location.reload();      
        }
    }

    
    return (
        <div>
        
            <div className='navbar' id="navbar">

                <div className='left_links'>
                <Link to={"/app"}>
                    <img src={logo} style={{"display":"inline-block","width":"auto"}} />
                </Link>
                
                <Link className='link ml-[40px]' to={"/app"}>Home</Link>
                <Link className='link' to={"/app/podcasts"}>Podcasts</Link>
                <Link className='link' to={"/app/verticals"}>Verticals</Link>
                </div>


                <div id="search_navbar" className='search_navbar'>
                    <form onSubmit={handleSubmit}>
                    <input id="search_tf" type="text" placeholder='Search here...'/>
                    <button type="submit" className='submit_btn'><MdSearch/></button>
                    </form>
                </div>
                
                
                <div className='right_links'>
                <button className='link' id="show_menu_btn" onClick={showMoreSubmen}>
                    <FaEllipsisV className='inline text-white'/>            
                </button>

                <button className='search_modal_trigger' onClick={showSearchModal}>
                    <FaSearch />
                </button>
                
                

                {
                (auth_status === "loading")?
                    (<button className='link'>Loading...</button>):
                    (auth_status === "success")?
                    (
                        <div className='inline'>
                        <Link className="link" to={`/app/user/dashboard`}>{user.username}</Link>
                        <Link className='link' onClick={logout}>Sign out</Link>
                        </div>
                    ):
                    (<Link className='link' to={"/app/sign-in"}>Sign in</Link>)
                }
                
                </div>        
            </div>
            
            <div className="bg-blue-600 h-2 mt-[60px] p-0 transition-all fixed z-50" id='progress_bar'></div>
        
            <br/>
            

        

        
            <div id="search_modal" style={{"zIndex":"100"}} className={`hidden overflow-y-scroll fixed top-0 px-3 bg-[#000000ec] items-center justify-center h-screen w-screen sm:px-[15%] md:px-[25%] lg:px-[30%]`}>
                <div className="relative z-50 w-full max-h-full">
                    <div className="relative w-full my-4">
                        {/* <!-- Modal content --> */}
                        <div className="search_form_container">
                            <button onClick={closeModal} type="button" className="close_modal_btn" data-modal-hide="authentication-modal">
                                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                            <div className="px-6 py-6 lg:px-8">
                                <h3 className='modal_title'>Search</h3>
                                <form className="space-y-6" action="#" onSubmit={handleSubmit}>
                                    
                                    <div>
                                        <label>Search phrase</label>
                                        <input type="text" name="phrase" id="phrase" placeholder="search here..." required />
                                    </div>
                                    
                                    <input type="submit" className="btn" />
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div id="settings_modal" style={{"zIndex":"100"}} className={`hidden overflow-y-scroll fixed top-0 px-3 bg-[#000000ec] items-center justify-center h-screen w-screen sm:px-[15%] md:px-[25%] lg:px-[30%]`}>
                <div className="relative z-50 w-full max-h-full">
                    <div className="relative w-full">
                        {/* <!-- Modal content --> */}
                        <div className="search_form_container">
                            <button onClick={closeModal} type="button" className="close_modal_btn" data-modal-hide="authentication-modal">
                                <svg aria-hidden="true" className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                                <span className="sr-only">Close modal</span>
                            </button>
                            <div className="px-6 py-6 lg:px-8">
                                <h3 className='modal_title'>Settings</h3>
                                <span>Select theme</span>
                                {
                                (window.localStorage.getItem("darkmode")!==null)?
                                    (window.localStorage.getItem("darkmode") === "dark")?
                                    <select onChange={get_dark_mode_value} id='theme_chooser_select' defaultValue={`dark`}>
                                        <option value="dark" key="dark">Dark</option>
                                        <option value="light" key="light">Light</option>
                                        <option value="system" key="system">System</option>
                                    </select>
                                    :                
                                    <select onChange={get_dark_mode_value} id='theme_chooser_select' defaultValue={`light`}>
                                        <option value="dark" key="dark">Dark</option>
                                        <option value="light" key="light">Light</option>
                                        <option value="system" key="system">System</option>
                                    </select>
                                :
                                <select onChange={get_dark_mode_value} id='theme_chooser_select' defaultValue={`system`}>
                                    <option value="dark" key="dark">Dark</option>
                                    <option value="light" key="light">Light</option>
                                    <option value="system" key="system">System</option>
                                </select>
                                }
                                
                            </div>
                        </div>
                    </div>
                </div>
            </div> 

            <DownnavbarComponent />

        </div>    
    );

};

export default NavbarComponent;