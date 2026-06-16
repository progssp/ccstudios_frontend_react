export const api_route = '/system/api/v1';
export const main_route = "/app";
// const url_prefixer = '';
export var url_get_video_list = `${api_route}/get_vid`;
export let search_route = `${api_route}/search`;
export let load_video_details_route = `${api_route}/load-video-details`;
export let get_page_meta_data_route = `${api_route}/get-page-meta-data`;

//user routes
export let register_api_route = `${api_route}/user/register`;
export let login_api_route = `${api_route}/user/login`;
export let logout_api_route = `${api_route}/user/logout`;
export let check_auth_api_route = `${api_route}/user/check-auth`;
export let check_username_api_route = `${api_route}/user/check-username-availability`;