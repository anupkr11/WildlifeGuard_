import React from "react";
import BlogCard from "./BlogCard";

interface BlogListProps {
  blogs: any[];
}

const BlogList: React.FC<BlogListProps> = ({ blogs }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {blogs.map((blog, index) => (
        <BlogCard key={blog.ID || blog.id || index} blog={blog} index={index} />
      ))}
    </div>
  );
};

export default BlogList;
