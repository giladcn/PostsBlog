import { Component, OnDestroy, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BlogService } from '../blog.service';
import { Subscription } from 'rxjs';
import { BlogPost, CHARS_AND_DIGITS } from '../blog.utils';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.scss'],
})
export class BlogComponent implements OnInit, OnDestroy {
  posts: BlogPost[] = [];
  filteredPosts: BlogPost[] = [];
  postDetails: any = null;
  currentPost = -1;
  lat = 0;
  lng = 0;
  isFilterdByLocation = false;
  newPost: BlogPost = { id: -1, lat: 0, lng: 0, active: true, mine: true, title: '', description: '', content: ''};
  subscriptions: Subscription = new Subscription();
  form!: FormGroup;
  regexError = 'Letters only please...';
  locationLoading = false;
  locationError = '';
  colors = [
    '#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b',
    '#fa709a', '#ff6b6b', '#ffd93d', '#6bcf7f', '#4d96ff',
    '#ff6bea', '#6fe7dd', '#ff9a56', '#a78bfa', '#34d399'
  ];

  get id(): AbstractControl | null {
    return this.form?.get('id');
  }

  get title(): AbstractControl | null {
    return this.form?.get('title');
  }

  get description(): AbstractControl | null {
    return this.form?.get('description');
  }

  get content(): AbstractControl | null {
    return this.form?.get('content');
  }

  constructor(private blogService: BlogService, private formBuilder: FormBuilder, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.form = this.initForm();
    this.subscriptions.add(this.blogService.getPosts().subscribe(
      posts => {
        this.posts = posts;
        this.filteredPosts = posts;
        navigator?.geolocation?.getCurrentPosition((geo) => {
          this.form.get('lat')?.setValue(this.lat = geo.coords.latitude);
          this.form.get('lng')?.setValue(this.lng = geo.coords.longitude);
        });
      },
      error => {
        console.error('Failed to load posts', error);
      }
    ));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  filterByText(text: string): void {
    this.filteredPosts = this.posts.filter(post =>
      post.title.includes(text) ||
      post.description.includes(text) ||
      post.content.includes(text)
    );
  }

  filterByLocation(): void {
    if (this.isFilterdByLocation) {
      this.filteredPosts = this.posts;
    } else {
      this.filteredPosts = this.posts.filter(post =>
        Math.abs(post.lat - this.lat) <= 0.00002 &&
        Math.abs(post.lng - this.lng) <= 0.00002
      );
    }
    this.isFilterdByLocation = !this.isFilterdByLocation;
  }

  private initForm(): FormGroup {
    return this.formBuilder.group({
        lat: [0],
        lng: [0],
        mine: [true],
        id: [-1, [Validators.required]],
        title: ['', [Validators.required, Validators.pattern(CHARS_AND_DIGITS)]],
        description: ['', [Validators.required, Validators.pattern(CHARS_AND_DIGITS)]],
        content: ['', [Validators.pattern(CHARS_AND_DIGITS)]],
    });
  }

  editPost(i: number, post: BlogPost): void {
    this.currentPost = i;
    this.id?.setValue(post.id);
    this.title?.setValue(post.title);
    this.description?.setValue(post.description);
    this.content?.setValue(post.content);
  }

  private clearForm(): void {
    this.title?.setValue('');
    this.title?.markAsUntouched()
    this.description?.setValue('');
    this.description?.markAsUntouched()
    this.content?.setValue('');
    this.form.get('lat')?.setValue(this.lat);
    this.form.get('lng')?.setValue(this.lng);
  }

  async createPost(): Promise<void> {
    if (this.form.valid) {
      if (this.currentPost >= 0) {
        this.blogService.updatePost(this.form.value).toPromise().then(post => {
          post.mine = true;
          this.posts[this.currentPost] = post;
          this.currentPost = -1;
          this.clearForm();
        });
      } else {
        this.blogService.createPost(this.form.value).toPromise().then(post => {
          post.mine = true;
          this.posts.push(post);
          this.clearForm();
        });
      }
    }
  }

  deletePost(i: number): void {
    const post = this.posts[i];
    if (confirm(`Are you sure you want to delete "${post.title}"?`)) {
      this.blogService.deletePost(post.id).toPromise().then(() => {
        this.posts.splice(i, 1);
        this.cdr.markForCheck();
        if (this.currentPost === i) {
          this.currentPost = -1;
          this.clearForm();
        }
      });
    }
  }
}
