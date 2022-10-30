import './NavbarComponent.css';
import {AiOutlineMenu} from 'react-icons/ai';
import {Link} from 'react-router-dom';

const NavbarComponent = () => {  
  
  return (
    <div>
      
      <div className='bg-app-nav-bar-color left-0 top-0 w-full px-8 py-2'>
        <div>
          <Link to={'/'} className='w-auto'>
            <img src="/logo192.png" className='transition-all duration-700 w-10' />
          </Link>
        </div>        
      </div>

    </div>    
  );

};

export default NavbarComponent;