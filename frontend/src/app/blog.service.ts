import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { apiUrl, BlogPost } from './blog.utils';

@Injectable({
  providedIn: 'root',
})
export class BlogService {
  constructor(private http: HttpClient) {}

  getPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(apiUrl).pipe(
      catchError(err => of(err))
    );
  }
  createPost(post: BlogPost): Observable<any> {
    return this.http.post(apiUrl, post);
  }
  updatePost(post: BlogPost): Observable<any> {
    return this.http.put(apiUrl + '/' + post.id, post);
  }
  deletePost(id: number): Observable<any> {
    return this.http.delete(apiUrl + '/' + id);
  }
}
