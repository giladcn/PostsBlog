export const apiUrl = 'http://localhost:5177/api/posts';

export const CHARS_AND_DIGITS = /^[.,@ A-Za-zא-ת0-9\-']+$/i;

export type BlogPost = 
  Record<'id' | 'lat' | 'lng' , number> &
  Record<'active' | 'mine', boolean> &
  Record<'title' | 'description' | 'content' , string>
;
