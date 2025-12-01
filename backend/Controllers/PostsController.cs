using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

namespace BrokenBlogApi.Controllers
{
    [ApiController]
    [Route("api/posts")]
    public class PostsController : ControllerBase
    {
        private static Dictionary<int, BlogPost> Posts = new Dictionary<int, BlogPost>
        {
            [1] = new BlogPost { Id = 1, Title = "First Post", Description = "Description of first post", Content = "Content of first post", lat = 0, lng = 0 },
            [2] = new BlogPost { Id = 2, Title = "Second Post", Description = "Description of second post", Content = "Content of second post", lat = 0, lng = 0 }
        };

        [HttpGet]
        public IActionResult GetPosts()
        {
            return Ok(Posts.Values);
        }

        [HttpGet("{id}")]
        public IActionResult GetPost(int id)
        {
            var post = Posts[id];
            if (post == null) {
                return Problem("Post not found");
            }
            return Ok(post);
        }

        [HttpPost]
        public IActionResult CreatePost([FromBody] BlogPost post)
        {
            post.Id = Posts.Count + 1;
            Posts[post.Id] = post;
            return Ok(post);
        }

        [HttpPut("{id}")]
        public IActionResult UpdatePost(int id, [FromBody] BlogPost post)
        {
            if (Posts[id] == null || id != post.Id) {
                return Problem("Post not found");
            }
            Posts[id] = post;
            return Ok(post);
        }
        [HttpDelete("{id}")]
        public IActionResult DeletePost(int id)
        {
            if (Posts[id] == null) {
                return Problem("Post not found");
            }
            Posts.Remove(id);
            return Ok();
        }
    }

    public class BlogPost
    {
        public int Id { get; set; }
        [Required]
        public string Title { get; set; }=string.Empty;
        [Required]
        public string Description { get; set; }=string.Empty;
        public string Content { get; set; }=string.Empty;
        public float lat { get; set; }=0;
        public float lng { get; set; }=0;
    }
}
