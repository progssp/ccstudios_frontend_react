
import React, { useState,useEffect } from 'react';
import {Link,useNavigate} from "react-router-dom";
import { Helmet } from 'react-helmet';
import NavbarComponent from '../NavbarComponent/NavbarComponent';
import { url_get_video_list,load_video_details_route } from '../../URLS';
import { app_title, updateProgressBar } from '../../extra';

export default function InvalidRouteComponent() {

    
    return (
      <div>
        <p style={style.msg}>Invalid request.</p>
      </div> 
    )
}
const style = {
  msg:{
    fontSize : "20px",
    textAlign: "center",
    marginTop: "100px",
    color    : "var(--input_text_color)"
  }
};