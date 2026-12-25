
export const test_thumbnail_route = 'https://res.cloudinary.com/nz9dyumv/image/upload/v1792133159/samples/food/dessert.jpg';

export const api_route = '/system/api/v1';

// frontend routes
export const main_route = "/app";
export const frontend_podcasts_route = "/app/podcasts";
export const frontend_verticals_route = "/app/verticals";
export const frontend_watch_route = "/app/play";
export const frontend_search_route = "/app/search";
export const frontend_sign_in_route = "/app/sign-in";
export const frontend_sign_up_route = "/app/sign-up";
export const frontend_user_dashboard_route = "/app/user/dashboard";
export const frontend_user_content_route = "/app/user/content";

// const url_prefixer = '';
// api routes
export let url_get_video_list = `${api_route}/get_vid`;
export let search_route = `${api_route}/search`;
export let load_video_details_route = `${api_route}/load-video-details`;
export let get_page_meta_data_route = `${api_route}/get-page-meta-data`;

//user routes
export let register_api_route = `${api_route}/user/register`;
export let login_api_route = `${api_route}/user/login`;
export let logout_api_route = `${api_route}/user/logout`;
export let check_auth_api_route = `${api_route}/user/check-auth`;
export let check_username_api_route = `${api_route}/user/check-username-availability`;
export let upload_route = `${api_route}/user/upload`;
export let get_user_content = `${api_route}/user/get-user-content`;
export let get_content_signature = `${api_route}/user/content-signature`;
export let edit_content_route = `${api_route}/user/edit-content`;
export let delete_content_route = `${api_route}/user/delete-content`;