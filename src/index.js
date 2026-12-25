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
import { NotificationProvider } from './contexts/NotificationContext';
import { frontend_podcasts_route, frontend_search_route, frontend_sign_in_route, frontend_sign_up_route, frontend_user_content_route, frontend_user_dashboard_route, frontend_verticals_route, frontend_watch_route, main_route } from './URLS';
import ContentComponent from './components/ContentComponent/ContentComponent';
import { Protected } from './middlewares/Protected';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <BrowserRouter>
        <Routes>

            <Route path = {main_route} element = {
                <SocketProvider><NotificationProvider>
                    <HomePageComponent />
                </NotificationProvider></SocketProvider>
            } />

            <Route path = {frontend_podcasts_route} element={
                <SocketProvider><NotificationProvider>
                    <PodcastsComponent />
                    </NotificationProvider></SocketProvider>
            } />
            
            <Route path = {frontend_verticals_route} element={
                <SocketProvider><NotificationProvider>
                    <VerticalsComponent />
                </NotificationProvider></SocketProvider>
            } />
            
            <Route path = {`${frontend_watch_route}/:id`} element = {
                <SocketProvider><NotificationProvider>
                    <PlayerComponent />
                </NotificationProvider></SocketProvider>
                }/>
            
            <Route path={frontend_search_route} element={
                <SocketProvider><NotificationProvider>
                    <SearchComponent />
                </NotificationProvider></SocketProvider>
                }/>
            
            <Route path = {frontend_sign_in_route} element={
                <SocketProvider><NotificationProvider>
                    <Login />
                </NotificationProvider></SocketProvider>
                }/>
            
            <Route path = {frontend_sign_up_route} element={
                <SocketProvider><NotificationProvider>
                    <Login />
                </NotificationProvider></SocketProvider>
            }/>
            
            
            <Route path = {frontend_user_dashboard_route} element={
                <SocketProvider>
                    <NotificationProvider>
                        <Protected>
                            <DashboardComponent />
                        </Protected>
                    </NotificationProvider>
                </SocketProvider>
            }/>

            <Route path = {frontend_user_content_route} element={
                <SocketProvider>
                    <NotificationProvider>
                        <Protected>
                            <ContentComponent />
                        </Protected>
                    </NotificationProvider>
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
