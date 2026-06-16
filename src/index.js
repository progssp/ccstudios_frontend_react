import React from 'react';
import ReactDOM from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate} from "react-router-dom";
import './index.css';
import HomePageComponent from './components/HomePageComponent/HomePageComponent';
import StartPageComponent from './components/StartComponent/StartPageComponent';
import PlayerComponent from './components/PlayerComponent/PlayerComponent';
import SearchComponent from './components/SearchComponent/SearchComponent';
import Login from './components/LoginComponent/Login';
import PodcastsComponent from './components/PodcastsComponent/PodcastsComponent';
import VerticalsComponent from './components/VerticalsComponent/VerticalsComponent';

import InvalidRouteComponent from './components/InvalidRouteComponent/InvalidRouteComponent';
import DashboardComponent from './components/DashboardComponent/DashboardComponent';
import { SocketProvider } from './contexts/SocketContext';
import { Protected } from './middlewares/Protected';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <BrowserRouter>
        <Routes>
            <Route path="/app" element={<HomePageComponent />} />
            <Route path="/app/podcasts" element={<PodcastsComponent />} />
            <Route path="/app/verticals" element={<VerticalsComponent />} />
            <Route path="/app/play/:id" element={<PlayerComponent />}/>
            <Route path="/app/search" element={<SearchComponent />}/>
            <Route path="/app/sign-in" element={<Login />}/>
            <Route path="/app/sign-up" element={<Login />}/>
            
            
            <Route path="/app/user/dashboard" element={
                <SocketProvider>
                    <Protected>
                        <DashboardComponent />
                    </Protected>
                </SocketProvider>
            }/>            
            

            <Route path="*"  element={<InvalidRouteComponent />} />
            
            
        </Routes>
    </BrowserRouter>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();
